import { useCallback, useEffect, useMemo, useState } from "react";
import { Mail, Send, ShieldAlert, LoaderCircle } from "lucide-react";
import { adminFetch } from "../../lib/adminApi";
import "./MassCommunication.css";

interface Props {
  artistas: Array<{ nome: string; nome_artistico?: string }>;
}

interface CommunicationStatus {
  emailConfigured: boolean;
  emailOptInCount: number;
}

const SIGNATURE = "Atenciosamente,\nEquipe de Gestão Cultural de Bagé.\nMensagem automática, favor não responder.";

export default function MassCommunication({ artistas }: Props) {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<CommunicationStatus | null>(null);
  const [statusError, setStatusError] = useState("");
  const [statusLoading, setStatusLoading] = useState(true);
  const [confirmSend, setConfirmSend] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState("");
  const [sendError, setSendError] = useState("");
  const sampleName = artistas[0]?.nome_artistico || artistas[0]?.nome || "Nome do artista";
  const renderedMessage = useMemo(() => {
    const body = message.trim() || "Sua mensagem personalizada aparecerá aqui.";
    return `Olá, ${sampleName},\n\n${body}\n\n${SIGNATURE}`;
  }, [message, sampleName]);
  const loadStatus = useCallback(async () => {
    setStatusLoading(true);
    setStatusError("");
    setStatus(null);
    try {
      const response = await adminFetch("/admin/comunicacao/status");
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("A rota de comunicação não existe nesta API. Atualize o backend da Render para a versão que inclui a Central de E-mail.");
        }
        if (response.status === 401 || response.status === 403) {
          throw new Error("A sessão não foi reconhecida como administrativa. Entre novamente com uma conta administradora.");
        }
        const message = Array.isArray(data?.message) ? data.message.join(" ") : data?.message;
        throw new Error(typeof message === "string" ? message : `Não foi possível consultar a integração (HTTP ${response.status}).`);
      }
      setStatus(data as CommunicationStatus);
    } catch (error: unknown) {
      setStatusError(error instanceof Error
        ? error.message
        : "Não foi possível conectar à API de comunicação.");
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const sendCampaign = async () => {
    setSending(true);
    setSendError("");
    setSendResult("");
    try {
      const response = await adminFetch("/admin/comunicacao/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message.trim(), confirm: confirmSend }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(Array.isArray(data?.message) ? data.message.join(" ") : data?.message || "Não foi possível iniciar o envio.");
      setSendResult(`Envio concluído: ${data.sent} e-mail(s) enviado(s), ${data.failed} falha(s), de ${data.total} inscrito(s).`);
      setConfirmSend(false);
    } catch (error) {
      setSendError(error instanceof Error ? error.message : "Falha de conexão ao enviar a campanha.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mass-communication" aria-labelledby="mass-title">
      <header className="mass-heading">
        <div>
          <span className="mass-eyebrow">PAINEL ADMINISTRATIVO</span>
          <h1 id="mass-title">Disparo de Mensagens</h1>
          <p>Envie comunicados individuais aos artistas que autorizaram o recebimento por e-mail.</p>
        </div>
        <span className="mass-recipient-count">{status
          ? `${status.emailOptInCount} inscritos por e-mail`
          : statusLoading ? "Consultando consentimentos…" : "Consentimentos não verificados"}</span>
      </header>

      <div className="mass-columns">
        <section className="mass-editor" aria-labelledby="mass-editor-title">
          <h2 id="mass-editor-title">Editor de mensagem</h2>
          <label htmlFor="mass-message">Mensagem personalizada</label>
          <textarea
            id="mass-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={4000}
            placeholder="Escreva o comunicado que deseja enviar aos artistas..."
            rows={10}
          />
          <span className="mass-character-count">{message.length}/4000</span>

          <p className="mass-email-channel"><Mail size={17} aria-hidden="true" /> Canal de envio: E-mail</p>

          <div className={`mass-provider-notice${status?.emailConfigured ? " is-ready" : ""}${statusError ? " is-error" : ""}`} role={statusError ? "alert" : "status"}>
            <ShieldAlert size={19} aria-hidden="true" />
            <p>{statusError || (statusLoading
              ? "Consultando a API, o consentimento cadastrado e a configuração SMTP…"
              : status?.emailConfigured
                ? `SMTP configurado; a conexão será validada no envio. ${status.emailOptInCount} artista(s) autorizaram comunicados por e-mail. O limite é de 20 destinatários por campanha.`
                : "A API e o consentimento estão disponíveis, mas falta configurar o SMTP no servidor.")}</p>
          </div>
          {statusError && <button type="button" className="mass-status-retry" onClick={() => void loadStatus()} disabled={statusLoading}>{statusLoading ? "Consultando…" : "Verificar novamente"}</button>}
          {status && status.emailOptInCount > 0 && (
            <label className="mass-send-confirm"><input type="checkbox" checked={confirmSend} onChange={(event) => setConfirmSend(event.target.checked)} /> Confirmo o envio apenas aos {status.emailOptInCount} artista(s) inscritos por e-mail.</label>
          )}
          <button className="mass-send-button" type="button" onClick={sendCampaign} disabled={sending || statusLoading || !status?.emailConfigured || !confirmSend || message.trim().length < 10 || !(status && status.emailOptInCount > 0 && status.emailOptInCount <= 20)} aria-describedby="mass-send-status">
            {sending ? <LoaderCircle size={17} className="mass-spinner" aria-hidden="true" /> : <Send size={17} aria-hidden="true" />} {sending ? "Enviando..." : "Disparar mensagem por e-mail"}
          </button>
          {sendError && <p id="mass-send-status" className="mass-send-status is-error" role="alert">{sendError}</p>}
          {sendResult && <p id="mass-send-status" className="mass-send-status is-success" role="status">{sendResult}</p>}
          {!sendError && !sendResult && <p id="mass-send-status" className="mass-send-status">Cada inscrito recebe uma mensagem individual, com intervalo entre envios e link para cancelar a inscrição.</p>}
        </section>

        <section className="mass-preview" aria-labelledby="mass-preview-title">
          <div className="mass-preview-header">
            <div><h2 id="mass-preview-title">Prévia em tempo real</h2><p>Exemplo para {sampleName}</p></div>
          </div>

          <article className="mass-email-preview">
            <div className="mass-email-meta"><strong>Assunto:</strong> Comunicado cultural de Bagé</div>
            <div className="mass-email-content">
              <img src="/cmpcc-logo.png" alt="Logo do Conselho Municipal de Políticas Culturais de Bagé" />
              <h3>[CMPC] Conselho Municipal de Políticas Culturais de Bagé</h3>
              <p className="mass-message-body">{renderedMessage}</p>
            </div>
          </article>
        </section>
      </div>
    </section>
  );
}
