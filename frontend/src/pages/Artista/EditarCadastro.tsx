import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { API_URL } from "../../lib/apiConfig";
import {
  Check, Loader, User, Save, LogOut, CheckCircle, AlertCircle,
  Upload, Image, FileText, Video, Trash2, ExternalLink
} from "lucide-react";
import "../Cadastro/Cadastro.css";
import "./Artista.css";

interface CategoriaSedac {
  nome: string;
  sub: string;
  icon: string;
}

const CATEGORIAS_SEDAC: CategoriaSedac[] = [
  { nome: "Teatro", sub: "Atores, diretores, dramaturgos e técnicos de palco", icon: "🎭" },
  { nome: "Dança", sub: "Bailarinos, coreógrafos e companhias de dança", icon: "💃" },
  { nome: "Circo", sub: "Artistas circenses, palhaços, malabaristas e trupes", icon: "🤹" },
  { nome: "Artes Visuais", sub: "Pintores, escultores, fotógrafos, desenhistas e designers", icon: "🎨" },
  { nome: "Artesanato", sub: "Artesãos e criadores de arte popular manual", icon: "🧶" },
  { nome: "Audiovisual", sub: "Cineastas, roteiristas, produtores, editores e técnicos", icon: "🎬" },
  { nome: "Música", sub: "Cantores, instrumentistas, compositores, maestros e bandas", icon: "🎵" },
  { nome: "Leitura, Livro e Literatura", sub: "Escritores, poetas, editores, livreiros e mediadores", icon: "📚" },
  { nome: "Memória e Patrimônio", sub: "Preservação histórica, restauro e patrimônio", icon: "🏛️" },
  { nome: "Museus", sub: "Museólogos, curadores e trabalhadores de acervos", icon: "🏛️" },
  { nome: "Folclore e Tradição Gaúcha", sub: "Tradicionalistas, CTGs, peões e prendas", icon: "🌾" },
  { nome: "Culturas Populares", sub: "Expressões comunitárias urbanas e rurais", icon: "🪗" },
  { nome: "Carnaval", sub: "Escolas de samba, blocos e cadeia produtiva do samba", icon: "🥁" },
  { nome: "Diversidade Linguística", sub: "Línguas minoritárias, dialetos e línguas indígenas", icon: "🗣️" },
  { nome: "Técnicos e Bastidores", sub: "Iluminação, sonorização, figurinos, cenografia e produção técnica", icon: "🛠️" },
];

const TAGS_PREDEFINIDAS = [
  "Show ao Vivo", "Exposição", "Oficina / Workshop", "Teatro de Rua",
  "Música Autoral", "Cover / Tributo", "Produção Audiovisual", "Ilustração Digital",
  "Pintura em Tela", "Escultura", "Poesia / Slams", "Dança Contemporânea",
  "Dança de Salão", "Circo / Malabares", "Fotografia Eventos", "Fotografia Retrato",
  "Artesanato em Couro", "Artesanato em Madeira", "Tradição Gaúcha", "Carnaval / Samba",
  "Patrimônio Histórico", "Literatura Infantil"
];

const DISPONIBILIDADES = ["Fins de semana", "Dias úteis", "Feriados", "Eventos noturnos", "Eventos diurnos"];

interface Artista {
  id: number;
  nome: string;
  nome_artistico?: string;
  cpf_cnpj?: string;
  email: string;
  contato: string;
  cidade: string;
  area_atuacao: string;
  bio: string;
  tags?: string[];
  disponibilidade?: string[];
  foto_url?: string;
  instagram?: string;
  site?: string;
  status: string;
  media?: ArtistMedia[];
}

interface ArtistMedia {
  id: string;
  kind: "photo" | "gallery" | "portfolio" | "video";
  name: string;
  mime: string;
  url: string;
  thumbnail_url?: string | null;
}

type MediaUpload = {
  photo?: File;
  gallery: File[];
  portfolio?: File;
  video?: File;
};

async function artistFetch(path: string, init: RequestInit = {}) {
  const { data, error } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (error || !token) throw new Error("Sua sessão expirou. Entre novamente.");
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  return fetch(`${API_URL}${path}`, { ...init, headers });
}

export default function EditarCadastro() {
  const [form, setForm] = useState({
    nome: "", nome_artistico: "", cpf: "", cnpj: "", email: "", contato: "", cidade: "Bagé",
    categorias: [] as string[], bio: "", tags: [] as string[], disponibilidade: [] as string[],
    foto_url: "", foto_nome: "", galeria_nome: "", video_nome: "", audio_nome: "", portfolio_doc_nome: "",
    instagram: "", site: "",
  });
  const [artistaId, setArtistaId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [profileMedia, setProfileMedia] = useState<ArtistMedia[]>([]);
  const [mediaUpload, setMediaUpload] = useState<MediaUpload>({ gallery: [] });
  const [mediaActionId, setMediaActionId] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const res = await artistFetch("/artistas/me");
        if (!res.ok) {
          const payload = await res.json().catch(() => null);
          throw new Error(payload?.message || "Não foi possível carregar seu cadastro.");
        }
        const me = await res.json() as Artista;
        if (active) {
          setArtistaId(me.id);
          const initialCats = me.area_atuacao ? me.area_atuacao.split(",").map((c: string) => c.trim()).filter(Boolean) : [];
          
          let cpfVal = "";
          let cnpjVal = "";
          if (me.cpf_cnpj) {
            const parts = me.cpf_cnpj.split("/").map((s: string) => s.trim());
            if (parts[0]) cpfVal = parts[0];
            if (parts[1]) cnpjVal = parts[1];
          }

          setForm({
            nome: me.nome || "", nome_artistico: me.nome_artistico || "",
            cpf: cpfVal, cnpj: cnpjVal,
            email: me.email || "", contato: me.contato || "", cidade: me.cidade || "Bagé",
            categorias: initialCats, bio: me.bio || "",
            tags: Array.isArray(me.tags) ? me.tags : [],
            disponibilidade: me.disponibilidade || [],
            foto_url: me.foto_url || "", foto_nome: "", galeria_nome: "", video_nome: "", audio_nome: "", portfolio_doc_nome: "",
            instagram: me.instagram || "", site: me.site || "",
          });
          setProfileMedia(me.media || []);
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Não foi possível carregar seu cadastro.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadProfile();
    return () => { active = false; };
  }, []);

  const update = (field: string, value: unknown) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const toggleCategoria = (nomeCat: string) => {
    setForm((prev) => ({
      ...prev,
      categorias: prev.categorias.includes(nomeCat)
        ? prev.categorias.filter((c) => c !== nomeCat)
        : [...prev.categorias, nomeCat],
    }));
  };

  const toggleTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  };

  const toggleDisponibilidade = (v: string) =>
    setForm((prev) => ({
      ...prev,
      disponibilidade: prev.disponibilidade.includes(v)
        ? prev.disponibilidade.filter((x) => x !== v)
        : [...prev.disponibilidade, v],
    }));

  const handleFotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setError("A foto deve ser JPEG, PNG ou WebP e ter até 10 MB.");
      e.target.value = "";
      return;
    }
    setError("");
    setMediaUpload((prev) => ({ ...prev, photo: file }));
    setForm((prev) => ({ ...prev, foto_nome: file.name }));
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (profileMedia.filter((item) => item.kind === "gallery").length + mediaUpload.gallery.length + files.length > 8) {
      setError("O perfil pode ter até 8 imagens de galeria. Remova uma mídia antes de adicionar outra.");
      e.target.value = "";
      return;
    }
    if (files.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024)) {
      setError("As imagens devem ser JPEG, PNG ou WebP e ter até 10 MB cada.");
      e.target.value = "";
      return;
    }
    setError("");
    setMediaUpload((prev) => ({ ...prev, gallery: [...prev.gallery, ...files] }));
    setForm((prev) => ({ ...prev, galeria_nome: [...prev.galeria_nome.split(", ").filter(Boolean), ...files.map((file) => file.name)].join(", ") }));
    e.target.value = "";
  };

  const handleGenericFileUpload = (kind: "portfolio" | "video", e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const valid = kind === "portfolio"
      ? file.type === "application/pdf" && file.size <= 10 * 1024 * 1024
      : ["video/mp4", "video/webm"].includes(file.type) && file.size <= 10 * 1024 * 1024;
    if (!valid) {
      setError(kind === "portfolio" ? "O portfólio deve ser um PDF de até 10 MB." : "O vídeo deve ser MP4 ou WebM e ter até 10 MB.");
      e.target.value = "";
      return;
    }
    setError("");
    setMediaUpload((prev) => ({ ...prev, [kind]: file }));
    setForm((prev) => ({ ...prev, [kind === "portfolio" ? "portfolio_doc_nome" : "video_nome"]: file.name }));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/artista/login");
  };

  const handleSave = async () => {
    if (!artistaId) return;
    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      const res = await artistFetch("/artistas/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: form.nome,
          nome_artistico: form.nome_artistico || null,
          cpf_cnpj: [form.cpf.trim(), form.cnpj.trim()].filter(Boolean).join(" / ") || null,
          contato: form.contato,
          cidade: form.cidade || "Bagé",
          area_atuacao: form.categorias.join(", "),
          bio: form.bio,
          tags: form.tags,
          disponibilidade: form.disponibilidade,
          foto_url: form.foto_url || null,
          instagram: form.instagram || null,
          site: form.site || null,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        const detail = errData?.message ? (Array.isArray(errData.message) ? errData.message.join(", ") : errData.message) : `Erro ${res.status}`;
        throw new Error(detail);
      }

      const hasFiles = Boolean(mediaUpload.photo || mediaUpload.gallery.length || mediaUpload.portfolio || mediaUpload.video);
      if (hasFiles) {
        const multipart = new FormData();
        if (mediaUpload.photo) multipart.append("photo", mediaUpload.photo);
        mediaUpload.gallery.forEach((file) => multipart.append("gallery", file));
        if (mediaUpload.portfolio) multipart.append("portfolio", mediaUpload.portfolio);
        if (mediaUpload.video) multipart.append("video", mediaUpload.video);
        const uploadResponse = await artistFetch("/artistas/me/midias", { method: "POST", body: multipart });
        if (!uploadResponse.ok) {
          const uploadError = await uploadResponse.json().catch(() => null);
          throw new Error(uploadError?.message || `Os dados foram salvos, mas não foi possível enviar as mídias (erro ${uploadResponse.status}).`);
        }
      }

      const refreshed = await artistFetch("/artistas/me");
      if (refreshed.ok) {
        const updated = await refreshed.json() as Artista;
        setProfileMedia(updated.media || []);
        setForm((prev) => ({ ...prev, foto_url: updated.foto_url || "", foto_nome: "", galeria_nome: "", video_nome: "", portfolio_doc_nome: "" }));
      }
      setMediaUpload({ gallery: [] });
      setSuccess(true);
    } catch (err: unknown) {
      console.error("Erro ao atualizar:", err);
      const msg = err instanceof Error ? err.message : "Não foi possível conectar ao servidor.";
      if (msg.includes("Failed to fetch") || msg.includes("NetworkError") || msg.includes("http://localhost")) {
        setError("Não foi possível conectar ao servidor.");
      } else {
        setError(`Erro ao salvar: ${msg}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMedia = async (media: ArtistMedia) => {
    if (!window.confirm(`Remover “${media.name}” do seu perfil?`)) return;
    setMediaActionId(media.id);
    setError("");
    setSuccess(false);
    try {
      const response = await artistFetch(`/artistas/me/midias/${media.id}`, { method: "DELETE" });
      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.message || "Não foi possível remover esta mídia.");
      }
      setProfileMedia((current) => current.filter((item) => item.id !== media.id));
      setSuccess(true);
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Não foi possível remover esta mídia.");
    } finally {
      setMediaActionId("");
    }
  };

  return (
    <div className="cadastro-page">
      <div className="container artista-container">
        <div className="artista-title-wrap editar-cadastro-title">
          <div>
            <h1>Editar meu cadastro</h1>
            <p>Mantenha seus dados atualizados. Ao salvar, o cadastro volta para análise dos Gestores do Conselho Municipal de Políticas Culturais.</p>
          </div>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm" aria-label="Sair da Área do Artista">
            <LogOut size={14} aria-hidden="true" /> Sair
          </button>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 60 }} role="status" aria-label="Carregando dados do cadastro">
            <div className="spinner" aria-hidden="true" />
          </div>
        ) : !artistaId ? (
          <div className="artista-card" style={{ textAlign: "center", padding: 48 }}>
            <AlertCircle size={40} color="var(--amber)" style={{ margin: "0 auto 12px", display: "block" }} aria-hidden="true" />
            <h2>{error ? "Não foi possível carregar seu perfil" : "Nenhum cadastro encontrado"}</h2>
            <p style={{ color: "var(--text-secondary)", margin: "12px 0 20px", fontSize: 14 }}>
              {error || "Não há perfil de artista vinculado à sua conta. Faça um novo cadastro para acessar a Área do Artista."}
            </p>
            {error ? <Link to="/artista/login" className="btn btn-primary">Voltar ao login</Link> : <Link to="/cadastrar" className="btn btn-primary">Fazer cadastro</Link>}
          </div>
        ) : (
          <>
            <div className="artista-card">
              {success && (
                <div
                  className="editar-banner ok"
                  role="alert"
                  aria-live="polite"
                  style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 12, padding: 14, marginBottom: 20, color: "var(--teal)", display: "flex", alignItems: "center", gap: 10, fontSize: 14 }}
                >
                  <CheckCircle size={18} aria-hidden="true" /> Cadastro atualizado! Ele voltou para análise e aparecerá no catálogo após a aprovação.
                </div>
              )}
              {error && (
                <div className="form-error" role="alert" aria-live="assertive">{error}</div>
              )}

              <h2 className="artista-card-title">Dados básicos</h2>
              <div className="form-grid-2">
                <div className="input-group col-span-2">
                  <label htmlFor="edit-nome">Nome completo</label>
                  <input id="edit-nome" value={form.nome} onChange={(e) => update("nome", e.target.value)} autoComplete="name" />
                </div>
                <div className="input-group col-span-2">
                  <label htmlFor="edit-nome-artistico">Nome artístico</label>
                  <input id="edit-nome-artistico" value={form.nome_artistico} onChange={(e) => update("nome_artistico", e.target.value)} autoComplete="nickname" />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-cpf">CPF</label>
                  <input id="edit-cpf" value={form.cpf} onChange={(e) => update("cpf", e.target.value)} placeholder="000.000.000-00" autoComplete="off" />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-cnpj">CNPJ</label>
                  <input id="edit-cnpj" value={form.cnpj} onChange={(e) => update("cnpj", e.target.value)} placeholder="00.000.000/0001-00" autoComplete="off" />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-email">E-mail (login)</label>
                  <input
                    id="edit-email"
                    type="email"
                    value={form.email}
                    readOnly
                    aria-readonly="true"
                    aria-label="E-mail de login (não editável)"
                    autoComplete="email"
                    style={{ opacity: 0.7, cursor: "not-allowed" }}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-contato">Telefone / WhatsApp</label>
                  <input id="edit-contato" value={form.contato} onChange={(e) => update("contato", e.target.value)} autoComplete="tel" type="tel" />
                </div>
                <div className="input-group col-span-2">
                  <label htmlFor="edit-cidade">Cidade</label>
                  <input id="edit-cidade" value={form.cidade} onChange={(e) => update("cidade", e.target.value)} autoComplete="address-level2" />
                </div>
              </div>

              <h2 className="artista-card-title" style={{ marginTop: 32 }}>Atuação artística</h2>
              <div className="artista-section">
                <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
                  <legend className="artista-label">Categorias artísticas (selecione uma ou mais categorias que você se enquadra)</legend>
                  <div className="categoria-grid">
                    {CATEGORIAS_SEDAC.map((c) => {
                      const active = form.categorias.includes(c.nome);
                      return (
                        <button
                          key={c.nome}
                          type="button"
                          onClick={() => toggleCategoria(c.nome)}
                          className={`categoria-btn ${active ? "active" : ""}`}
                          aria-pressed={active}
                          aria-label={`${c.nome}: ${c.sub}${active ? " (selecionado)" : ""}`}
                        >
                          <div className="categoria-header-row">
                            <span><span aria-hidden="true">{c.icon}</span> {c.nome}</span>
                            {active && <Check size={16} color="var(--purple-primary)" aria-hidden="true" />}
                          </div>
                          <span className="categoria-subtext">{c.sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              <div className="artista-section" style={{ marginTop: 24 }}>
                <label className="artista-label" htmlFor="edit-bio">Mini-bio</label>
                <textarea id="edit-bio" rows={4} value={form.bio} onChange={(e) => update("bio", e.target.value)} />
              </div>

              <div className="artista-section" style={{ marginTop: 24 }}>
                <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
                  <legend className="artista-label">Tags / Palavras-chave</legend>
                  <div className="tag-grid">
                    {TAGS_PREDEFINIDAS.map((tag) => {
                      const active = form.tags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className={`tag-chip ${active ? "active" : ""}`}
                          aria-pressed={active}
                        >
                          {active && <Check size={12} aria-hidden="true" />}
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              <div className="artista-section" style={{ marginTop: 24 }}>
                <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
                  <legend className="artista-label">Disponibilidade</legend>
                  <div className="avail-grid">
                    {DISPONIBILIDADES.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => toggleDisponibilidade(v)}
                        className={`avail-btn ${form.disponibilidade.includes(v) ? "active" : ""}`}
                        aria-pressed={form.disponibilidade.includes(v)}
                      >
                        {form.disponibilidade.includes(v) && <Check size={13} aria-hidden="true" />}
                        {v}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>

              <h2 className="artista-card-title" style={{ marginTop: 32 }}>Materiais e Mídias</h2>
              {profileMedia.length > 0 && (
                <section className="artist-current-media" aria-labelledby="artist-current-media-title">
                  <h3 id="artist-current-media-title">Mídias atuais do perfil</h3>
                  <div className="artist-current-media-grid">
                    {profileMedia.map((media) => (
                      <article className="artist-current-media-item" key={media.id}>
                        {media.kind === "photo" || media.kind === "gallery" ? (
                          <a href={media.url} target="_blank" rel="noreferrer" aria-label={`Abrir imagem ${media.name}`}>
                            <img src={media.thumbnail_url || media.url} alt={media.name} />
                          </a>
                        ) : (
                          <a className="artist-current-media-file" href={media.url} target="_blank" rel="noreferrer">
                            {media.kind === "video" ? <Video size={24} aria-hidden="true" /> : <FileText size={24} aria-hidden="true" />}
                            <span>{media.name}</span><ExternalLink size={14} aria-hidden="true" />
                          </a>
                        )}
                        <div className="artist-current-media-footer">
                          <span>{media.kind === "photo" ? "Foto de perfil" : media.kind === "gallery" ? "Galeria" : media.kind === "video" ? "Vídeo" : "Portfólio PDF"}</span>
                          <button type="button" onClick={() => void handleRemoveMedia(media)} disabled={mediaActionId === media.id} aria-label={`Remover ${media.name}`}>
                            {mediaActionId === media.id ? <Loader size={15} className="spin" aria-hidden="true" /> : <Trash2 size={15} aria-hidden="true" />}
                            Remover
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                  <p>Os links temporários de visualização expiram; reabra esta tela para carregar as mídias novamente.</p>
                </section>
              )}
              <div className="upload-grid" style={{ marginTop: 16 }}>
                <div className="upload-card">
                  <div className="upload-card-head">
                    <div className="upload-icon" aria-hidden="true"><User size={22} aria-hidden="true" /></div>
                    <div>
                      <p className="upload-title">Foto de Perfil</p>
                      <p className="upload-subtitle">Atualizar imagem do perfil</p>
                    </div>
                  </div>
                  <button type="button" className="upload-btn" disabled={profileMedia.some((media) => media.kind === "photo")} onClick={() => document.getElementById("edit-upload-foto")?.click()}>
<Upload size={14} aria-hidden="true" /> Selecionar imagem
                      </button>
                      <input id="edit-upload-foto" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFotoUpload} style={{ display: "none" }} aria-label="Selecionar nova foto de perfil" />
                  {profileMedia.some((media) => media.kind === "photo") && <span className="upload-subtitle">Remova a foto atual antes de enviar outra.</span>}
                  {form.foto_nome && (
                    <span className="upload-file-name" aria-live="polite">
                      <Check size={12} aria-hidden="true" /> {form.foto_nome}
                    </span>
                  )}
                </div>

                <div className="upload-card">
                  <div className="upload-card-head">
                    <div className="upload-icon" aria-hidden="true"><Image size={22} aria-hidden="true" /></div>
                    <div>
                      <p className="upload-title">Fotos da Galeria</p>
                      <p className="upload-subtitle">Fotos de trabalhos</p>
                    </div>
                  </div>
                  <button type="button" className="upload-btn" onClick={() => document.getElementById("edit-upload-galeria")?.click()}>
<Upload size={14} aria-hidden="true" /> Carregar fotos
                      </button>
                      <input id="edit-upload-galeria" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleGalleryUpload} style={{ display: "none" }} aria-label="Selecionar fotos da galeria" />
                  {form.galeria_nome && (
                    <span className="upload-file-name" aria-live="polite">
                      <Check size={12} aria-hidden="true" /> {form.galeria_nome}
                    </span>
                  )}
                </div>

                <div className="upload-card">
                  <div className="upload-card-head">
                    <div className="upload-icon" aria-hidden="true"><FileText size={22} aria-hidden="true" /></div>
                    <div>
                      <p className="upload-title">Portfólio (Documento)</p>
                      <p className="upload-subtitle">PDF ou DOC</p>
                    </div>
                  </div>
                  <button type="button" className="upload-btn" disabled={profileMedia.some((media) => media.kind === "portfolio")} onClick={() => document.getElementById("edit-upload-portfolio")?.click()}>
<Upload size={14} aria-hidden="true" /> Enviar PDF
                      </button>
                      <input id="edit-upload-portfolio" type="file" accept="application/pdf,.pdf" onChange={(e) => handleGenericFileUpload("portfolio", e)} style={{ display: "none" }} aria-label="Selecionar documento de portfólio" />
                  {profileMedia.some((media) => media.kind === "portfolio") && <span className="upload-subtitle">Remova o PDF atual antes de enviar outro.</span>}
                  {form.portfolio_doc_nome && (
                    <span className="upload-file-name" aria-live="polite">
                      <Check size={12} aria-hidden="true" /> {form.portfolio_doc_nome}
                    </span>
                  )}
                </div>

                <div className="upload-card">
                  <div className="upload-card-head">
                    <div className="upload-icon" aria-hidden="true"><Video size={22} aria-hidden="true" /></div>
                    <div>
                      <p className="upload-title">Vídeos</p>
                      <p className="upload-subtitle">Vídeo MP4</p>
                    </div>
                  </div>
                  <button type="button" className="upload-btn" disabled={profileMedia.some((media) => media.kind === "video")} onClick={() => document.getElementById("edit-upload-video")?.click()}>
<Upload size={14} aria-hidden="true" /> Selecionar vídeo
                      </button>
                      <input id="edit-upload-video" type="file" accept="video/mp4,video/webm,.mp4,.webm" onChange={(e) => handleGenericFileUpload("video", e)} style={{ display: "none" }} aria-label="Selecionar vídeo de apresentação" />
                  {profileMedia.some((media) => media.kind === "video") && <span className="upload-subtitle">Remova o vídeo atual antes de enviar outro.</span>}
                  {form.video_nome && (
                    <span className="upload-file-name" aria-live="polite">
                      <Check size={12} aria-hidden="true" /> {form.video_nome}
                    </span>
                  )}
                </div>

              </div>

              <div className="form-grid-2" style={{ marginTop: 24 }}>
                <div className="input-group col-span-2">
                  <label htmlFor="edit-foto-url">URL da foto de perfil</label>
                  <input id="edit-foto-url" value={form.foto_url} onChange={(e) => update("foto_url", e.target.value)} placeholder="https://..." autoComplete="off" />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-instagram">Instagram</label>
                  <input id="edit-instagram" value={form.instagram} onChange={(e) => update("instagram", e.target.value)} placeholder="@seu.perfil" autoComplete="off" />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-site">Site</label>
                  <input id="edit-site" value={form.site} onChange={(e) => update("site", e.target.value)} placeholder="https://meusite.com.br" autoComplete="url" type="url" />
                </div>
              </div>
            </div>

            <div className="artista-nav">
              <Link to="/" className="btn btn-secondary">
                Cancelar
              </Link>
              <div className="artista-nav-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSave}
                  disabled={saving}
                  aria-label="Salvar alterações do cadastro"
                >
                  {saving
                    ? <><Loader size={16} className="spin" aria-hidden="true" /> <span>Salvando...</span></>
                    : <><Save size={16} aria-hidden="true" /> <span>Salvar alterações</span></>
                  }
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
