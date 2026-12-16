import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import {
  logDatabaseError,
  throwDatabaseError,
} from '../supabase/database-error';
import {
  PUBLIC_ARTISTA_COLUMNS,
  PublicArtista,
  toPublicArtista,
} from './public-artista';

import { CreateArtistaDto } from './dto/create-artista.dto';
import { UpdateArtistaDto } from './dto/update-artista.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { SelfUpdateArtistaDto } from './dto/self-update-artista.dto';
import { ArtistProfileService } from './profile/artist-profile.service';
import type { PreparedMedia } from './profile/media-validation';

type DbResult<T> = {
  data: T;
  error: { message: string; code?: string } | null;
  status?: number;
};

@Injectable()
export class ArtistasService {
  private readonly logger = new Logger(ArtistasService.name);

  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly profile: ArtistProfileService,
  ) {}

  async findAll() {
    const { data, error } = (await this.supabaseService
      .getDatabaseClient()
      .from('artistas')
      .select('*')
      .order('created_at', { ascending: false })) as DbResult<
      Record<string, unknown>[] | null
    >;

    if (error) throwDatabaseError(this.logger, 'artistas', 'select', error);
    return data;
  }

  async findAprovados() {
    const { data, error, status } = (await this.supabaseService
      .getDatabaseClient()
      .from('artistas')
      .select(PUBLIC_ARTISTA_COLUMNS)
      .eq('status', 'Aprovado')
      .order('created_at', { ascending: false })) as DbResult<
      PublicArtista[] | null
    >;

    if (error)
      throwDatabaseError(this.logger, 'artistas', 'select', error, status);
    return (data ?? []).map(toPublicArtista);
  }

  async findByOwnerEmail(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail)
      throw new BadRequestException('Conta de artista inválida.');
    const { data, error } = (await this.supabaseService
      .getDatabaseClient()
      .from('artistas')
      .select(
        'id,nome,nome_artistico,cpf_cnpj,email,contato,cidade,area_atuacao,bio,tags,disponibilidade,foto_url,instagram,site,status',
      )
      .eq('email', normalizedEmail)
      .limit(2)) as DbResult<Record<string, unknown>[] | null>;

    if (error) throwDatabaseError(this.logger, 'artistas', 'select', error);
    if (!data?.length)
      throw new NotFoundException(
        'Nenhum cadastro está vinculado a esta conta.',
      );
    if (data.length > 1)
      throw new ConflictException(
        'Há mais de um cadastro vinculado a esta conta. Contate o suporte.',
      );
    return data[0];
  }

  async updateByOwnerEmail(email: string, updateDto: SelfUpdateArtistaDto) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail)
      throw new BadRequestException('Conta de artista inválida.');
    const owner = await this.findByOwnerEmail(normalizedEmail);
    const { data, error } = (await this.supabaseService
      .getDatabaseClient()
      .from('artistas')
      .update({ ...updateDto, status: 'Pendente' })
      .eq('id', Number(owner.id))
      .select(
        'id,nome,nome_artistico,email,contato,cidade,area_atuacao,bio,tags,disponibilidade,foto_url,instagram,site,status',
      )
      .single()) as DbResult<Record<string, unknown> | null>;

    if (error) throwDatabaseError(this.logger, 'artistas', 'update', error);
    if (!data) throw new NotFoundException('Cadastro não encontrado.');
    return data;
  }

  async markOwnerProfilePending(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const owner = await this.findByOwnerEmail(normalizedEmail);
    const { data, error } = (await this.supabaseService
      .getDatabaseClient()
      .from('artistas')
      .update({ status: 'Pendente' })
      .eq('id', Number(owner.id))
      .select('id')
      .single()) as DbResult<{ id: number } | null>;
    if (error) throwDatabaseError(this.logger, 'artistas', 'update', error);
    if (!data) throw new NotFoundException('Cadastro não encontrado.');
    return { status: 'Pendente' as const };
  }

  async create(createDto: CreateArtistaDto, media: PreparedMedia[] = []) {
    const { senha, ...payload } = createDto;
    const databaseClient = this.supabaseService.getDatabaseClient();
    const { data: existing, error: lookupError } = (await databaseClient
      .from('artistas')
      .select('id')
      .eq('email', createDto.email)
      .limit(1)) as DbResult<{ id: number }[] | null>;
    if (lookupError) {
      logDatabaseError(this.logger, 'artistas', 'select', lookupError);
      throw new ServiceUnavailableException(
        'Não foi possível verificar o e-mail do cadastro.',
      );
    }
    if (existing?.length) {
      throw new ConflictException('Este e-mail já possui um cadastro.');
    }
    const userId = await this.createAuthUser(createDto.email, senha);

    let result: DbResult<{ id: number } | null> | null = null;
    try {
      result = await databaseClient
        .from('artistas')
        .insert([
          {
            ...payload,
            receber_comunicados_email:
              createDto.receber_comunicados_email === true,
            comunicados_email_consent_at:
              createDto.receber_comunicados_email === true
                ? new Date().toISOString()
                : null,
            status: 'Pendente',
          },
        ])
        .select('id')
        .single();
    } catch {
      // Sem resposta do banco, o commit pode ter ocorrido; não apagar Auth às cegas.
    }

    if (!result) {
      this.logger.error(
        'Resultado ambíguo ao inserir ficha; revisão manual necessária.',
      );
      throw new ServiceUnavailableException(
        'Cadastro sem confirmação. Contate o suporte antes de tentar novamente.',
      );
    }
    if (result.error) {
      logDatabaseError(this.logger, 'artistas', 'insert', result.error);
      await this.compensateNewUser(userId);
      if (result.error.code === '23505') {
        throw new ConflictException('Já existe um cadastro com este e-mail.');
      }
      throw new ServiceUnavailableException(
        'Não foi possível salvar o cadastro. Tente novamente.',
      );
    }
    if (!result.data) {
      this.logger.error(
        'Ficha sem confirmação após inserção; revisão manual necessária.',
      );
      throw new ServiceUnavailableException(
        'Cadastro sem confirmação. Contate o suporte antes de tentar novamente.',
      );
    }
    // Ficha/Auth já persistidos: erro de mídia é parcial, sem recriar a conta.
    let mediaUpload: 'saved' | 'pending' = 'saved';
    if (media.length) {
      try {
        await this.profile.store(result.data.id, media);
      } catch {
        mediaUpload = 'pending';
        this.logger.warn(
          'Cadastro persistido; mídias aguardam recuperação administrativa.',
        );
      }
    }
    // Só solicitar confirmação depois de confirmar a ficha. Falha de e-mail
    // não desfaz um cadastro persistido nem reutiliza a senha em outra chamada.
    const emailVerification = await this.requestEmailConfirmation(
      createDto.email,
    );
    return {
      id: result.data.id,
      status: 'Pendente',
      email_verification: emailVerification,
      ...(media.length ? { media_upload: mediaUpload } : {}),
    };
  }

  private async requestEmailConfirmation(
    email: string,
  ): Promise<'requested' | 'pending'> {
    try {
      const { error } = await this.supabaseService.getAuthClient().auth.resend({
        type: 'signup',
        email,
        options: {
          // URL fixa da aplicação oficial; não aceitar redirect fornecido no POST.
          emailRedirectTo:
            'https://cadastro-de-artistas.vercel.app/artista/login',
        },
      });
      if (error) throw error;
      return 'requested';
    } catch {
      this.logger.warn(
        'Cadastro persistido; solicitação de confirmação de e-mail pendente.',
      );
      return 'pending';
    }
  }

  private async createAuthUser(email: string, senha: string): Promise<string> {
    try {
      const { data, error } = await this.supabaseService
        .getDatabaseClient()
        .auth.admin.createUser({
          email,
          password: senha,
          email_confirm: false,
        });
      if (error) {
        if (
          ['email_exists', 'user_already_exists'].includes(error.code ?? '')
        ) {
          throw new ConflictException('Este e-mail já possui uma conta.');
        }
        if (
          ['validation_failed', 'email_address_invalid'].includes(
            error.code ?? '',
          )
        ) {
          throw new BadRequestException('E-mail inválido para cadastro.');
        }
        if (error.code === 'weak_password') {
          throw new BadRequestException(
            'A senha não atende à política de segurança do Supabase.',
          );
        }
        throw new ServiceUnavailableException(
          'Não foi possível criar a conta de acesso.',
        );
      }
      if (!data.user?.id) {
        throw new ServiceUnavailableException(
          'Não foi possível confirmar a criação da conta.',
        );
      }
      return data.user.id;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new ServiceUnavailableException(
        'Não foi possível acessar o serviço de autenticação.',
      );
    }
  }

  private async compensateNewUser(userId: string): Promise<void> {
    try {
      const { error } = await this.supabaseService
        .getDatabaseClient()
        .auth.admin.deleteUser(userId);
      if (error) throw error;
    } catch {
      this.logger.error(
        'Falha ao compensar conta recém-criada após erro no cadastro.',
      );
      throw new ServiceUnavailableException(
        'Cadastro incompleto. Contate o suporte antes de tentar novamente.',
      );
    }
  }

  async updateStatus(id: number, status: UpdateStatusDto['status']) {
    const { data, error } = (await this.supabaseService
      .getDatabaseClient()
      .from('artistas')
      .update({ status })
      .eq('id', id)
      .select()
      .single()) as DbResult<Record<string, unknown> | null>;

    if (error) throwDatabaseError(this.logger, 'artistas', 'update', error);
    return data;
  }

  async update(id: number, updateDto: UpdateArtistaDto) {
    const payload = { ...updateDto };
    const forceStatus = payload.forceStatus === true;
    delete payload.forceStatus;
    if (!forceStatus) payload.status = 'Pendente';

    const { data, error } = (await this.supabaseService
      .getDatabaseClient()
      .from('artistas')
      .update(payload)
      .eq('id', id)
      .select()
      .single()) as DbResult<Record<string, unknown> | null>;

    if (error) throwDatabaseError(this.logger, 'artistas', 'update', error);
    return data;
  }

  async delete(id: number) {
    const cleanupJob = await this.profile.prepareArtistDeletion(id);
    const { error } = await this.supabaseService
      .getDatabaseClient()
      .from('artistas')
      .delete()
      .eq('id', id);

    if (error) throwDatabaseError(this.logger, 'artistas', 'delete', error);
    const cleanupPending = cleanupJob
      ? !(await this.profile.cleanup(cleanupJob))
      : false;
    return {
      message: 'Artista excluído com sucesso.',
      ...(cleanupPending ? { cleanup_pending: true } : {}),
    };
  }
}
