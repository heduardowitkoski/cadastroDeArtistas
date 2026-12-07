import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { API_URL } from "../../lib/apiConfig";
import "./CancelarInscricao.css";

export default function CancelarInscricao() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [state, setState] = useState<"ready" | "loading" | "done" | "error">("ready");

  const cancel = async () => {
    setState("loading");
    try {
      const response = await fetch(`${API_URL}/comunicacao/unsubscribe?token=${encodeURIComponent(token)}`, { method: "POST" });
      if (!response.ok) throw new Error("Não foi possível concluir o cancelamento.");
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <main className="communication-unsubscribe-page">
      <section className="communication-unsubscribe-card" aria-labelledby="unsubscribe-title">
        <img src="/cmpcc-logo.png" alt="CMPC de Bagé" />
        <h1 id="unsubscribe-title">Cancelar comunicados por e-mail</h1>
        {!token ? <p>O link de cancelamento está inválido ou incompleto.</p>
          : state === "done" ? <p role="status">Inscrição cancelada. Você não receberá novos comunicados por e-mail.</p>
          : <>
            <p>Confirme para deixar de receber comunicados culturais por e-mail.</p>
            {state === "error" && <p role="alert" className="communication-unsubscribe-error">Não foi possível concluir agora. Tente novamente mais tarde.</p>}
            <button type="button" onClick={cancel} disabled={state === "loading"}>{state === "loading" ? "Cancelando…" : "Confirmar cancelamento"}</button>
          </>}
        <Link to="/">Voltar ao Cadastro Municipal de Artistas</Link>
      </section>
    </main>
  );
}
