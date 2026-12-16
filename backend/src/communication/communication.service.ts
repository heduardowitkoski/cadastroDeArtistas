import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';
import nodemailer, { type Transporter } from 'nodemailer';
import { SupabaseService } from '../supabase/supabase.service';
import type { SendCommunicationDto } from './dto/send-communication.dto';

type CommunicationRecipient = {
  id: number;
  nome: string;
  nome_artistico: string | null;
  email: string;
};

type DbResult<T> = {
  data: T;
  error: { message: string; code?: string } | null;
  count?: number | null;
};

const SUBJECT = 'Comunicado cultural de Bagé';
const MAX_CAMPAIGN_RECIPIENTS = 20;
const SEND_DELAY_MS = 650;

@Injectable()
export class CommunicationService {
  private readonly logger = new Logger(CommunicationService.name);
  private sending = false;

  constructor(
    private readonly supabase: SupabaseService,
    private readonly config: ConfigService,
  ) {}

  async getStatus() {
    const { count, error } = (await this.supabase
      .getDatabaseClient()
      .from('artistas')
      .select('id', { count: 'exact', head: true })
      .eq('receber_comunicados_email', true)) as DbResult<null>;

    if (error) {
      this.logger.warn('Consulta de preferências de comunicação indisponível.');
      throw new ServiceUnavailableException(
        'A configuração de comunicados ainda não está disponível no banco. Aplique a migration de preferências.',
      );
    }

    return {
      emailConfigured: this.smtpConfigured(),
      emailOptInCount: count ?? 0,
    };
  }

  async sendEmailCampaign(input: SendCommunicationDto) {
    if (input.confirm !== true) {
      throw new BadRequestException('Confirme o envio antes de disparar.');
    }
    if (!this.smtpConfigured()) {
      throw new ServiceUnavailableException(
        'Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS e SMTP_FROM_EMAIL no ambiente do backend.',
      );
    }
    if (this.sending) {
      throw new ConflictException('Já existe um disparo em andamento.');
    }

    const { data, error } = (await this.supabase
      .getDatabaseClient()
      .from('artistas')
      .select('id,nome,nome_artistico,email')
      .eq('receber_comunicados_email', true)
      .order('created_at', { ascending: true })) as DbResult<
      CommunicationRecipient[] | null
    >;

    if (error) {
      this.logger.warn('Consulta de destinatários para comunicado falhou.');
      throw new ServiceUnavailableException(
        'Não foi possível carregar os artistas inscritos para comunicados.',
      );
    }
    const recipients = data ?? [];
    if (!recipients.length) {
      throw new BadRequestException(
        'Nenhum artista autorizou o recebimento de comunicados por e-mail.',
      );
    }
    if (recipients.length > MAX_CAMPAIGN_RECIPIENTS) {
      throw new BadRequestException(
        `Este disparo excede o limite de ${MAX_CAMPAIGN_RECIPIENTS} destinatários. Divida a campanha em envios menores.`,
      );
    }

    this.sending = true;
    let transporter: Transporter | undefined;
    let sent = 0;
    let failed = 0;
    try {
      transporter = this.createTransport();
      await transporter.verify();
      for (let index = 0; index < recipients.length; index += 1) {
        const recipient = recipients[index];
        const displayName = recipient.nome_artistico?.trim() || recipient.nome;
        const unsubscribeUrl = this.unsubscribeUrl(recipient.id);
        const body = `[CMPC] Conselho Municipal de Políticas Culturais de Bagé\n\nOlá, ${displayName},\n\n${input.message.trim()}\n\nAtenciosamente,\nEquipe de Gestão Cultural de Bagé.\nMensagem automática, favor não responder.\n\nPara deixar de receber comunicados por e-mail, acesse: ${unsubscribeUrl}`;
        const logoUrl = `${this.config.get<string>('FRONTEND_URL')?.split(',')[0]?.trim().replace(/\/$/, '')}/cmpcc-logo.png`;
        const html = `<div style="font-family:Arial,sans-serif;color:#233c5d;max-width:640px;margin:auto"><img src="${escapeHtml(logoUrl)}" alt="CMPC" width="64" height="64" style="object-fit:contain"><h2 style="font-size:18px;color:#16335f">[CMPC] Conselho Municipal de Políticas Culturais de Bagé</h2><p>Olá, ${escapeHtml(displayName)},</p><p>${escapeHtml(input.message.trim()).replace(/\n/g, '<br>')}</p><p>Atenciosamente,<br>Equipe de Gestão Cultural de Bagé.<br>Mensagem automática, favor não responder.</p><hr><p style="font-size:12px;color:#607797">Para deixar de receber comunicados por e-mail, <a href="${escapeHtml(unsubscribeUrl)}">cancele sua inscrição</a>.</p></div>`;
        try {
          await transporter.sendMail({
            from: this.fromAddress(),
            to: recipient.email,
            subject: SUBJECT,
            text: body,
            html,
            headers: {
              'List-Unsubscribe': `<${this.apiBaseUrl()}/comunicacao/unsubscribe?token=${encodeURIComponent(this.unsubscribeToken(recipient.id))}>`,
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
            },
          });
          sent += 1;
        } catch {
          failed += 1;
          // Não registrar e-mail, conteúdo, token nem resposta SMTP que possa conter PII.
        }
        if (index < recipients.length - 1) await delay(SEND_DELAY_MS);
      }
      this.logger.log(
        `Campanha de e-mail concluída: ${sent} enviados, ${failed} falhas.`,
      );
      return { total: recipients.length, sent, failed };
    } catch {
      this.logger.error(
        'Não foi possível iniciar a campanha de e-mail via SMTP.',
      );
      throw new ServiceUnavailableException(
        'O servidor SMTP não aceitou a conexão. Confira host, porta e credenciais.',
      );
    } finally {
      this.sending = false;
      transporter?.close();
    }
  }

  async unsubscribeEmail(token: string) {
    const artistId = this.artistIdFromToken(token);
    const { error } = await this.supabase
      .getDatabaseClient()
      .from('artistas')
      .update({ receber_comunicados_email: false })
      .eq('id', artistId);
    if (error) {
      this.logger.warn('Cancelamento de inscrição de e-mail falhou.');
      throw new ServiceUnavailableException(
        'Não foi possível cancelar a inscrição agora. Tente novamente.',
      );
    }
    return { message: 'Inscrição de comunicados por e-mail cancelada.' };
  }

  private smtpConfigured() {
    return Boolean(
      this.config.get<string>('SMTP_HOST')?.trim() &&
      this.config.get<string>('SMTP_PORT')?.trim() &&
      this.config.get<string>('SMTP_USER')?.trim() &&
      this.config.get<string>('SMTP_PASS') &&
      this.config.get<string>('SMTP_FROM_EMAIL')?.trim() &&
      this.config.get<string>('COMMUNICATION_UNSUBSCRIBE_SECRET') &&
      this.config.get<string>('FRONTEND_URL')?.trim(),
    );
  }

  private createTransport(): Transporter {
    const port = Number(this.config.get<string>('SMTP_PORT'));
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new ServiceUnavailableException('SMTP_PORT inválida.');
    }
    const secure =
      this.config.get<string>('SMTP_SECURE') === 'true' || port === 465;
    return nodemailer.createTransport({
      host: this.config.get<string>('SMTP_HOST'),
      port,
      secure,
      auth: {
        user: this.config.get<string>('SMTP_USER'),
        pass: this.config.get<string>('SMTP_PASS'),
      },
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 30_000,
      tls: { minVersion: 'TLSv1.2' },
    });
  }

  private fromAddress() {
    const name =
      this.config.get<string>('SMTP_FROM_NAME')?.trim() ||
      'Conselho Municipal de Políticas Culturais de Bagé';
    const email = this.config.get<string>('SMTP_FROM_EMAIL')?.trim();
    return { name, address: email };
  }

  private unsubscribeSecret() {
    const secret = this.config.get<string>('COMMUNICATION_UNSUBSCRIBE_SECRET');
    if (!secret)
      throw new ServiceUnavailableException(
        'Configuração de cancelamento ausente.',
      );
    return secret;
  }

  private unsubscribeToken(artistId: number) {
    const id = String(artistId);
    const signature = createHmac('sha256', this.unsubscribeSecret())
      .update(id)
      .digest('base64url');
    return `${id}.${signature}`;
  }

  private artistIdFromToken(token: string) {
    if (typeof token !== 'string')
      throw new BadRequestException('Token de cancelamento inválido.');
    const [id, signature, extra] = token.split('.');
    if (!id || !signature || extra !== undefined || !/^\d+$/.test(id)) {
      throw new BadRequestException('Token de cancelamento inválido.');
    }
    const expected = createHmac('sha256', this.unsubscribeSecret())
      .update(id)
      .digest('base64url');
    const suppliedBytes = Buffer.from(signature);
    const expectedBytes = Buffer.from(expected);
    if (
      suppliedBytes.length !== expectedBytes.length ||
      !timingSafeEqual(suppliedBytes, expectedBytes)
    ) {
      throw new BadRequestException('Token de cancelamento inválido.');
    }
    return Number(id);
  }

  private unsubscribeUrl(artistId: number) {
    const frontend = this.config
      .get<string>('FRONTEND_URL')
      ?.split(',')[0]
      ?.trim();
    if (!frontend)
      throw new ServiceUnavailableException('FRONTEND_URL não configurada.');
    return `${frontend.replace(/\/$/, '')}/comunicacao/cancelar?token=${encodeURIComponent(this.unsubscribeToken(artistId))}`;
  }

  private apiBaseUrl() {
    return (
      this.config.get<string>('API_PUBLIC_URL') ||
      'https://cadastro-artistas-api-matheus.onrender.com'
    ).replace(/\/$/, '');
  }
}

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character] ?? character,
  );
}

function delay(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
