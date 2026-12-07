/**
 * Janaína Estética & Beleza — Sistema PDV Integrado
 * Central principal de operações conectando CLIENT PORTFOLIO, OUR SCHEDULE,
 * OUR SERVICES, Profissionais, Comissões, Produtos, Estoque e Fluxo de Caixa.
 */

const STORAGE_KEY = "jb_beauty_manager_state_v2";
const DB_NAME = "JBBeautyManagerDB";
const DB_STORE = "snapshots";

const SITUACOES_AGENDA = [
  "Aguardando confirmação",
  "Confirmado",
  "Concluído",
  "Cancelado"
];

const CATEGORIAS_SERVICO = [
  "Unhas",
  "Cabelos",
  "Terapia capilar",
  "Maquiagem",
  "Sobrancelhas",
  "Estética",
  "Penteados"
];

const FORMAS_PAGAMENTO_PDV = [
  "Débito",
  "Crédito",
  "PIX",
  "Dinheiro",
  "Crédito Bemol",
  "Pagamento pendente"
];

const SERVICOS_INICIAIS = [
  ["Manicure", "Unhas", 35, 45],
  ["Pedicure", "Unhas", 40, 50],
  ["Esmaltação em Gel", "Unhas", 50, 45],
  ["Spa dos Pés", "Unhas", 100, 60],
  ["Alongamento em Gel / Acrílico", "Unhas", 120, 90],
  ["Design de Sobrancelhas", "Sobrancelhas", 45, 30],
  ["Design de Sobrancelhas com Henna", "Sobrancelhas", 55, 40],
  ["Escova Modelada", "Cabelos", 70, 60],
  ["Corte Feminino", "Cabelos", 80, 60],
  ["Progressiva", "Cabelos", 250, 180],
  ["Hidratação Profunda", "Terapia capilar", 100, 60],
  ["Coloração", "Cabelos", 180, 120],
  ["Mechas / Iluminado", "Cabelos", 600, 240],
  ["Maquiagem Social", "Maquiagem", 150, 90],
  ["Penteado", "Penteados", 120, 90],
  ["Ventosaterapia", "Estética", 80, 45]
];

function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function formatBRL(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function escapeHTML(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateReadable(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  return `${d} ${meses[Number(m) - 1] || m}, ${y}`;
}

function createInitialState() {
  const hoje = getTodayISO();
  return {
    meta: {
      referenceDate: hoje,
      updatedAt: new Date().toISOString()
    },
    configuracoes: {
      nomeSalao: "Janaína Estética & Beleza",
      proprietaria: "Janaína",
      telefone: "(92) 99999-0000",
      whatsapp: "(92) 99999-0000",
      endereco: "Manaus - AM",
      logoDataUrl: "",
      horarioInicio: "08:00",
      horarioFim: "19:00",
      diasFuncionamento: [1, 2, 3, 4, 5, 6],
      taxaReservaPadrao: 30,
      tipoTaxaReserva: "percentual",
      valorTaxaFixa: 50,
      comissaoPadrao: 40,
      formasPagamento: [...FORMAS_PAGAMENTO_PDV]
    },
    clientes: [
      {
        id: "cli_1",
        nome: "Camila Souza",
        telefone: "(92) 98888-1111",
        whatsapp: "(92) 98888-1111",
        nascimento: "1996-04-12",
        endereco: "Centro, Manaus - AM",
        observacoes: "Prefere atendimento no período da manhã.",
        ativa: true
      },
      {
        id: "cli_2",
        nome: "Fernanda Lima",
        telefone: "(92) 98888-2222",
        whatsapp: "(92) 98888-2222",
        nascimento: "1992-09-23",
        endereco: "Adrianópolis, Manaus - AM",
        observacoes: "Cliente VIP — gosta de nail art delicada.",
        ativa: true
      }
    ],
    profissionais: [
      {
        id: "pro_1",
        apelido: "Janaína",
        nomeCompleto: "Janaína Oliveira",
        telefone: "(92) 99999-0000",
        whatsapp: "(92) 99999-0000",
        especialidades: ["Estética", "Sobrancelhas", "Cabelos"],
        percentualComissao: 50,
        formaRecebimento: "PIX",
        periodicidade: "Semanal",
        ativa: true
      },
      {
        id: "pro_2",
        apelido: "Bruna",
        nomeCompleto: "Bruna Mendes",
        telefone: "(92) 97777-3333",
        whatsapp: "(92) 97777-3333",
        especialidades: ["Unhas"],
        percentualComissao: 40,
        formaRecebimento: "PIX",
        periodicidade: "Quinzenal",
        ativa: true
      }
    ],
    servicos: SERVICOS_INICIAIS.map(([nome, categoria, valorPadrao, duracaoMin], idx) => ({
      id: `srv_${idx + 1}`,
      nome,
      categoria,
      descricao: `${nome} — procedimento especializado (${categoria}).`,
      valorPadrao,
      duracaoMin,
      imagemUrl: "",
      produtosUtilizados: idx < 3 ? ["prd_1"] : idx === 10 ? ["prd_2"] : [],
      profissionaisHabilitadas: ["pro_1", "pro_2"],
      ativo: true
    })),
    agendamentos: [
      {
        id: "agd_1",
        clienteId: "cli_1",
        profissionalId: "pro_2",
        servicoId: "srv_1",
        data: hoje,
        horaInicio: "09:00",
        duracaoMin: 45,
        valor: 35,
        tipoComissao: "percentual",
        valorComissaoConfig: 40,
        comissaoValor: 14,
        valorEmpresa: 21,
        situacao: "Confirmado",
        reservaValor: 10.5,
        reservaPaga: true,
        observacoes: ""
      },
      {
        id: "agd_2",
        clienteId: "cli_2",
        profissionalId: "pro_1",
        servicoId: "srv_6",
        data: hoje,
        horaInicio: "14:00",
        duracaoMin: 30,
        valor: 45,
        tipoComissao: "percentual",
        valorComissaoConfig: 50,
        comissaoValor: 22.5,
        valorEmpresa: 22.5,
        situacao: "Aguardando confirmação",
        reservaValor: 13.5,
        reservaPaga: false,
        observacoes: "Reserva pendente de confirmação."
      }
    ],
    bloqueios: [],
    listaEspera: [],
    atendimentos: [],
    comissoes: [],
    movimentacoesFinanceiras: [
      {
        id: "fin_init_1",
        tipo: "entrada",
        data: hoje,
        descricao: "Sinal/Reserva confirmada — Camila Souza",
        categoria: "Reserva de Agendamento",
        formaPagamento: "PIX",
        valor: 10.5,
        referenciaId: "agd_res_agd_1",
        historico: [{ data: new Date().toISOString(), acao: "Criado na inicialização" }]
      }
    ],
    produtos: [
      {
        id: "prd_1",
        nome: "Esmalte Cremoso Rose Nude",
        categoria: "Unhas",
        codigo: "ESM-001",
        quantidade: 12,
        unidade: "un",
        custo: 7.5,
        valorVenda: 18,
        estoqueMinimo: 5,
        validade: "2027-08-15",
        imagemUrl: "",
        informacoesAdicionais: "Secagem rápida, brilho intenso.",
        fornecedor: "Distribuidora Norte"
      },
      {
        id: "prd_2",
        nome: "Máscara Reconstrutora Capilar 1kg",
        categoria: "Terapia capilar",
        codigo: "CAP-014",
        quantidade: 3,
        unidade: "un",
        custo: 58,
        valorVenda: 110,
        estoqueMinimo: 4,
        validade: "2026-12-20",
        imagemUrl: "",
        informacoesAdicionais: "Uso profissional em terapia capilar.",
        fornecedor: "Beauty Atacado"
      }
    ],
    movimentacoesEstoque: [],
    lembretes: [
      "Conferir reservas pendentes antes das 18h.",
      "Verificar estoque da Máscara Reconstrutora Capilar."
    ]
  };
}

class JBBeautyStore {
  constructor() {
    this.state = null;
    this.idbReady = this.initIndexedDB();
  }

  initIndexedDB() {
    return new Promise((resolve) => {
      if (!("indexedDB" in window)) return resolve(false);
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(false);
    });
  }

  async persistToIndexedDB(snapshot) {
    const db = await this.idbReady;
    if (!db || typeof db.transaction !== "function") return;
    try {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).put(snapshot, "current");
    } catch (_) {}
  }

  async load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        this.state = JSON.parse(raw);
        this.ensureStateDefaults();
        return this.state;
      } catch (_) {}
    }

    const db = await this.idbReady;
    if (db && typeof db.transaction === "function") {
      const idbData = await new Promise((resolve) => {
        try {
          const tx = db.transaction(DB_STORE, "readonly");
          const getReq = tx.objectStore(DB_STORE).get("current");
          getReq.onsuccess = () => resolve(getReq.result || null);
          getReq.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
      if (idbData) {
        this.state = idbData;
        this.ensureStateDefaults();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        return this.state;
      }
    }

    this.state = createInitialState();
    this.save();
    return this.state;
  }

  ensureStateDefaults() {
    if (!this.state.configuracoes) this.state.configuracoes = {};
    this.state.configuracoes.formasPagamento = [...FORMAS_PAGAMENTO_PDV];
    if (!Array.isArray(this.state.clientes)) this.state.clientes = [];
    if (!Array.isArray(this.state.profissionais)) this.state.profissionais = [];
    if (!Array.isArray(this.state.servicos)) this.state.servicos = [];
    if (!Array.isArray(this.state.agendamentos)) this.state.agendamentos = [];
    if (!Array.isArray(this.state.atendimentos)) this.state.atendimentos = [];
    if (!Array.isArray(this.state.comissoes)) this.state.comissoes = [];
    if (!Array.isArray(this.state.produtos)) this.state.produtos = [];
    if (!Array.isArray(this.state.movimentacoesFinanceiras)) this.state.movimentacoesFinanceiras = [];

    this.state.servicos.forEach((s) => {
      if (!Array.isArray(s.produtosUtilizados)) s.produtosUtilizados = [];
      if (typeof s.imagemUrl !== "string") s.imagemUrl = "";
    });
    this.state.produtos.forEach((p) => {
      if (typeof p.imagemUrl !== "string") p.imagemUrl = "";
      if (typeof p.informacoesAdicionais !== "string") p.informacoesAdicionais = "";
    });
  }

  save() {
    if (!this.state) return;
    this.state.meta.updatedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    this.persistToIndexedDB(this.state);
  }
}

class JBBeautyPOSApp {
  constructor() {
    this.store = new JBBeautyStore();
    this.state = null;

    // Rota inicial padrão: PDV como centro principal
    this.activeRoute = "pdv";
    this.selectedCategory = "Todos";
    this.searchQuery = "";

    // Estado do Caixa PDV ativo
    this.posCart = {
      clienteId: "",
      profissionalId: "",
      agendamentoVinculadoId: "",
      modoAtendimento: "Salão",
      itens: [], // { servicoId, nome, valor, duracaoMin, qtd }
      entradaJaPaga: 0,
      pagamentos: [] // { forma, valor }
    };

    // Filtros da Agenda
    this.agendaView = "diaria";
    this.agendaDate = getTodayISO();
    this.agendaProfFilter = "all";
    this.agendaSitFilter = "all";

    this.confirmResolver = null;
    this.dirtyModalCheck = null;
  }

  async init() {
    this.state = await this.store.load();
    this.agendaDate = this.state.meta.referenceDate || getTodayISO();
    if (!this.posCart.profissionalId && this.state.profissionais[0]) {
      this.posCart.profissionalId = this.state.profissionais[0].id;
    }
    this.bindGlobalEvents();
    this.renderLogoUI();
    this.navigate("pdv");
  }

  toast(message, type = "info") {
    const container = document.getElementById("feedbackBanner");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 250);
    }, 3200);
  }

  renderLogoUI() {
    const logoUrl = this.state?.configuracoes?.logoDataUrl || "";
    const img = document.getElementById("railLogoImg");
    const fallback = document.getElementById("railLogoFallback");
    const drawerTitle = document.getElementById("drawerSalonTitle");
    if (drawerTitle) drawerTitle.textContent = this.state.configuracoes.nomeSalao;

    if (logoUrl) {
      img?.setAttribute("src", logoUrl);
      img?.classList.remove("hidden");
      fallback?.classList.add("hidden");
    } else {
      img?.classList.add("hidden");
      fallback?.classList.remove("hidden");
    }
  }

  openConfirm(title, message) {
    return new Promise((resolve) => {
      this.confirmResolver = resolve;
      document.getElementById("confirmTitle").textContent = title;
      document.getElementById("confirmMessage").innerHTML = message;
      document.getElementById("confirmBackdrop").classList.remove("hidden");
    });
  }

  closeConfirm(result = false) {
    document.getElementById("confirmBackdrop").classList.add("hidden");
    if (this.confirmResolver) {
      const r = this.confirmResolver;
      this.confirmResolver = null;
      r(result);
    }
  }

  openModal({ title, bodyHTML, footerHTML = "", dirtyCheck = null }) {
    this.dirtyModalCheck = dirtyCheck;
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = bodyHTML;
    document.getElementById("modalFooter").innerHTML = footerHTML;
    document.getElementById("modalBackdrop").classList.remove("hidden");
  }

  async closeModal(force = false) {
    const backdrop = document.getElementById("modalBackdrop");
    if (backdrop.classList.contains("hidden")) return;
    if (!force && typeof this.dirtyModalCheck === "function" && this.dirtyModalCheck()) {
      const discard = await this.openConfirm("Alterações não salvas", "Deseja descartar as alterações?");
      if (!discard) return;
    }
    this.dirtyModalCheck = null;
    backdrop.classList.add("hidden");
    document.getElementById("modalBody").innerHTML = "";
    document.getElementById("modalFooter").innerHTML = "";
  }

  // ==========================================================================
  // CÁLCULOS FINANCEIROS, RESERVAS E COMISSÕES
  // ==========================================================================
  calcularReserva(valorTotal) {
    const cfg = this.state.configuracoes;
    const total = Math.max(0, Number(valorTotal || 0));
    let reserva = 0;
    if (cfg.tipoTaxaReserva === "fixo") {
      reserva = Math.min(total, Number(cfg.valorTaxaFixa || 0));
    } else {
      reserva = Number(((total * Number(cfg.taxaReservaPadrao || 30)) / 100).toFixed(2));
    }
    const restante = Number((total - reserva).toFixed(2));
    return { reserva, restante };
  }

  calcularComissaoIndividual(valorServico, tipoComissao = "percentual", valorConfig = 0) {
    const total = Math.max(0, Number(valorServico || 0));
    const cfgVal = Math.max(0, Number(valorConfig || 0));
    const comissao =
      tipoComissao === "fixo"
        ? Number(Math.min(total, cfgVal).toFixed(2))
        : Number(((total * Math.min(100, cfgVal)) / 100).toFixed(2));
    const empresa = Number(Math.max(0, total - comissao).toFixed(2));
    return { comissao, empresa };
  }

  timeToMinutes(hhmm) {
    const [h, m] = String(hhmm || "00:00").split(":").map(Number);
    return h * 60 + m;
  }

  minutesToTime(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  temConflitoAgendamento({ profissionalId, data, horaInicio, duracaoMin, ignorarId = null }) {
    const inicioNovo = this.timeToMinutes(horaInicio);
    const fimNovo = inicioNovo + Number(duracaoMin || 30);

    const conflitoAgd = this.state.agendamentos.some((a) => {
      if (ignorarId && a.id === ignorarId) return false;
      if (a.profissionalId !== profissionalId || a.data !== data) return false;
      if (a.situacao === "Cancelado") return false;
      const ini = this.timeToMinutes(a.horaInicio);
      const fim = ini + Number(a.duracaoMin || 30);
      return inicioNovo < fim && fimNovo > ini;
    });
    if (conflitoAgd) return true;

    return this.state.bloqueios.some((b) => {
      if (b.data !== data) return false;
      if (b.profissionalId && b.profissionalId !== "all" && b.profissionalId !== profissionalId) return false;
      return inicioNovo < this.timeToMinutes(b.horaFim) && fimNovo > this.timeToMinutes(b.horaInicio);
    });
  }

  gerarSlotsDia(data, profissionalId = "all") {
    const cfg = this.state.configuracoes;
    const inicio = this.timeToMinutes(cfg.horarioInicio || "08:00");
    const fim = this.timeToMinutes(cfg.horarioFim || "19:00");
    const slots = [];

    for (let t = inicio; t < fim; t += 30) {
      const hora = this.minutesToTime(t);
      const ocupado = this.state.agendamentos.some((a) => {
        if (a.data !== data || a.situacao === "Cancelado") return false;
        if (profissionalId !== "all" && a.profissionalId !== profissionalId) return false;
        const aIni = this.timeToMinutes(a.horaInicio);
        const aFim = aIni + Number(a.duracaoMin || 30);
        return t >= aIni && t < aFim;
      });
      const bloqueado = this.state.bloqueios.some((b) => {
        if (b.data !== data) return false;
        if (profissionalId !== "all" && b.profissionalId && b.profissionalId !== "all" && b.profissionalId !== profissionalId) return false;
        return t >= this.timeToMinutes(b.horaInicio) && t < this.timeToMinutes(b.horaFim);
      });
      slots.push({ hora, disponivel: !ocupado && !bloqueado });
    }
    return slots;
  }

  registrarMovimentoFinanceiro({ tipo, data, descricao, categoria, formaPagamento, valor, referenciaId }) {
    const val = Number(valor || 0);
    if (val <= 0) return;

    const existente = referenciaId
      ? this.state.movimentacoesFinanceiras.find((m) => m.referenciaId === referenciaId && m.categoria === categoria)
      : null;

    if (existente) {
      existente.valor = val;
      existente.formaPagamento = formaPagamento;
      existente.historico.push({ data: new Date().toISOString(), acao: "Atualizado sem duplicação" });
    } else {
      this.state.movimentacoesFinanceiras.unshift({
        id: uid("fin"),
        tipo,
        data,
        descricao,
        categoria,
        formaPagamento,
        valor: val,
        referenciaId: referenciaId || null,
        historico: [{ data: new Date().toISOString(), acao: "Lançamento criado" }]
      });
    }
  }

  sincronizarAgendamentoFinanceiro(agd) {
    if (!agd) return;
    const cli = this.state.clientes.find((c) => c.id === agd.clienteId);
    const pro = this.state.profissionais.find((p) => p.id === agd.profissionalId);
    const srv = this.state.servicos.find((s) => s.id === agd.servicoId);
    const clienteNome = cli?.nome || "Cliente";
    const profNome = pro?.apelido || "Profissional";
    const servicoNome = srv?.nome || "Serviço";

    const comCalc = this.calcularComissaoIndividual(
      agd.valor,
      agd.tipoComissao || "percentual",
      agd.valorComissaoConfig ?? pro?.percentualComissao ?? 0
    );
    agd.comissaoValor = comCalc.comissao;
    agd.valorEmpresa = comCalc.empresa;

    if (agd.situacao === "Cancelado") {
      this.state.comissoes = this.state.comissoes.filter((c) => c.agendamentoId !== agd.id);
      this.state.movimentacoesFinanceiras = this.state.movimentacoesFinanceiras.filter(
        (m) => m.referenciaId !== `agd_srv_${agd.id}` && m.referenciaId !== `agd_com_${agd.id}`
      );
      return;
    }

    if (agd.reservaPaga && Number(agd.reservaValor || 0) > 0) {
      this.registrarMovimentoFinanceiro({
        tipo: "entrada",
        data: agd.data || this.state.meta.referenceDate,
        descricao: `Reserva recebida — ${clienteNome} (${agd.data} ${agd.horaInicio})`,
        categoria: "Reserva de Agendamento",
        formaPagamento: "PIX",
        valor: Number(agd.reservaValor),
        referenciaId: `agd_res_${agd.id}`
      });
    }

    if (agd.situacao === "Concluído") {
      const existenteCom = this.state.comissoes.find((c) => c.agendamentoId === agd.id);
      const labelRegra =
        agd.tipoComissao === "fixo"
          ? `Fixo (${formatBRL(agd.valorComissaoConfig)})`
          : `${Number(agd.valorComissaoConfig || 0)}%`;

      if (existenteCom) {
        existenteCom.data = agd.data;
        existenteCom.profissionalId = agd.profissionalId;
        existenteCom.profissionalNome = profNome;
        existenteCom.clienteNome = clienteNome;
        existenteCom.servicoNome = servicoNome;
        existenteCom.producao = Number(agd.valor || 0);
        existenteCom.comissao = agd.comissaoValor;
        existenteCom.parteSalao = agd.valorEmpresa;
        existenteCom.regraDescricao = labelRegra;
      } else {
        this.state.comissoes.unshift({
          id: uid("com"),
          agendamentoId: agd.id,
          data: agd.data,
          profissionalId: agd.profissionalId,
          profissionalNome: profNome,
          clienteNome,
          servicoNome,
          producao: Number(agd.valor || 0),
          tipoComissao: agd.tipoComissao || "percentual",
          valorConfig: Number(agd.valorComissaoConfig || 0),
          percentual: agd.tipoComissao === "percentual" ? Number(agd.valorComissaoConfig || 0) : null,
          regraDescricao: labelRegra,
          comissao: agd.comissaoValor,
          parteSalao: agd.valorEmpresa,
          paga: false,
          dataPagamento: null
        });
      }

      const valorEfetivo = agd.reservaPaga
        ? Math.max(0, Number((Number(agd.valor || 0) - Number(agd.reservaValor || 0)).toFixed(2)))
        : Number(agd.valor || 0);

      if (valorEfetivo > 0) {
        this.registrarMovimentoFinanceiro({
          tipo: "entrada",
          data: agd.data || this.state.meta.referenceDate,
          descricao: `Serviço concluído (${servicoNome}) — ${clienteNome} • Prof.: ${profNome}`,
          categoria: "Atendimento Concluído",
          formaPagamento: "PIX",
          valor: valorEfetivo,
          referenciaId: `agd_srv_${agd.id}`
        });
      }
    }
  }

  // ==========================================================================
  // NAVEGAÇÃO PRINCIPAL E DRAWER DA ENGRENAGEM (⚙️)
  // ==========================================================================
  toggleGearDrawer(open) {
    const backdrop = document.getElementById("gearDrawerBackdrop");
    if (open) {
      backdrop.classList.remove("hidden");
    } else {
      backdrop.classList.add("hidden");
    }
  }

  navigate(route) {
    this.activeRoute = route;
    this.toggleGearDrawer(false);

    document.querySelectorAll(".rail-btn[data-route]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === route);
    });
    document.querySelectorAll(".gear-link[data-route]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === route);
    });

    const shell = document.getElementById("appShell");
    const checkoutPanel = document.getElementById("posCheckoutPanel");

    if (route === "pdv") {
      shell.classList.remove("full-module");
      checkoutPanel.classList.remove("hidden");
      this.renderPDV();
    } else {
      shell.classList.add("full-module");
      checkoutPanel.classList.add("hidden");
      this.renderSubModule(route);
    }
  }

  // ==========================================================================
  // TELA PRINCIPAL: PDV — CAIXA (LAYOUT DE REFERÊNCIA + PALETA DOURADA/PRETA)
  // ==========================================================================
  getClienteResumoFinanceiro(clienteId) {
    if (!clienteId) return null;
    const cli = this.state.clientes.find((c) => c.id === clienteId);
    if (!cli) return null;

    const agds = this.state.agendamentos.filter((a) => a.clienteId === clienteId);
    const atds = this.state.atendimentos.filter((t) => t.clienteId === clienteId);

    const entradasPagasAgd = agds
      .filter((a) => a.reservaPaga && a.situacao !== "Cancelado")
      .reduce((s, a) => s + Number(a.reservaValor || 0), 0);

    const totalPagoAtds = atds.reduce((s, t) => s + Number(t.totalPago || t.valorFinal || 0), 0);
    const saldoDevedorAtds = atds.reduce((s, t) => s + Number(t.valorPendente || 0), 0);

    // Verifica se há agendamento ativo para hoje com reserva já paga
    const agdAtivo = agds.find(
      (a) => ["Confirmado", "Aguardando confirmação"].includes(a.situacao) && a.reservaPaga
    );

    return {
      cliente: cli,
      totalAgendamentos: agds.length,
      totalAtendimentos: atds.length,
      totalPago: totalPagoAtds + entradasPagasAgd,
      saldoPendente: saldoDevedorAtds,
      agendamentoAtivo: agdAtivo || null
    };
  }

  calcularTotaisPDV() {
    const subtotal = this.posCart.itens.reduce((s, it) => s + Number(it.valor) * Number(it.qtd), 0);
    const entradaPaga = Math.min(subtotal, Math.max(0, Number(this.posCart.entradaJaPaga || 0)));
    const saldoRestante = Math.max(0, Number((subtotal - entradaPaga).toFixed(2)));

    const totalPagamentosInformados = this.posCart.pagamentos.reduce(
      (s, p) => s + (p.forma === "Pagamento pendente" ? 0 : Math.max(0, Number(p.valor || 0))),
      0
    );
    const valorPendenteExplicit = this.posCart.pagamentos
      .filter((p) => p.forma === "Pagamento pendente")
      .reduce((s, p) => s + Math.max(0, Number(p.valor || 0)), 0);

    const totalPagoNestaVenda = Number(totalPagamentosInformados.toFixed(2));
    const faltaPagar = Math.max(0, Number((saldoRestante - totalPagoNestaVenda).toFixed(2)));

    return {
      subtotal,
      entradaPaga,
      saldoRestante,
      totalPagoNestaVenda,
      valorPendenteExplicit,
      faltaPagar
    };
  }

  renderPDV() {
    const main = document.getElementById("mainWorkspace");
    const checkout = document.getElementById("posCheckoutPanel");
    const hoje = this.state.meta.referenceDate;
    const q = this.searchQuery.toLowerCase();

    const categorias = ["Todos", ...CATEGORIAS_SERVICO];
    const servicosFiltrados = this.state.servicos.filter((s) => {
      if (!s.ativo) return false;
      if (this.selectedCategory !== "Todos" && s.categoria !== this.selectedCategory) return false;
      if (q && !s.nome.toLowerCase().includes(q) && !s.categoria.toLowerCase().includes(q)) return false;
      return true;
    });

    main.innerHTML = `
      <header class="pos-header">
        <div>
          <span class="pos-date">${formatDateReadable(hoje)} • PDV Central</span>
          <h1 class="pos-brand-title">${escapeHTML(this.state.configuracoes.nomeSalao)}</h1>
        </div>
        <div class="pos-search-bar">
          <span>🔍</span>
          <input type="search" id="pdvServiceSearch" placeholder="Pesquisar serviços (OUR SERVICES)..." value="${escapeHTML(this.searchQuery)}" />
        </div>
        <div class="filter-group">
          <button type="button" class="btn btn-dark" onclick="app.openAgendamentoModal()">+ Novo Agendamento</button>
          <button type="button" class="btn btn-secondary" onclick="app.navigate('agenda')">Consultar Agenda</button>
        </div>
      </header>

      <div class="pos-section-head">
        <h2>Catálogo de Serviços (OUR SERVICES)</h2>
        <span class="muted">${servicosFiltrados.length} procedimentos disponíveis</span>
      </div>

      <div class="category-pills">
        ${categorias
          .map(
            (cat) =>
              `<button type="button" class="cat-pill ${this.selectedCategory === cat ? "active" : ""}" data-cat="${escapeHTML(cat)}">${escapeHTML(cat)}</button>`
          )
          .join("")}
      </div>

      <div class="services-grid">
        ${servicosFiltrados
          .map((s) => {
            const vincPrds = (s.produtosUtilizados || []).length;
            return `
              <article class="service-card">
                <div class="service-card-visual">
                  <span class="service-cat-tag">${escapeHTML(s.categoria)}</span>
                  ${
                    s.imagemUrl
                      ? `<img src="${escapeHTML(s.imagemUrl)}" alt="${escapeHTML(s.nome)}" />`
                      : `<div class="service-card-icon">✦</div>`
                  }
                </div>
                <div>
                  <div class="service-title-row">
                    <h4>${escapeHTML(s.nome)}</h4>
                    <span class="service-price">${formatBRL(s.valorPadrao)}</span>
                  </div>
                  <p class="service-desc">${escapeHTML(s.descricao || s.categoria)}</p>
                </div>
                <div class="service-card-footer">
                  <span class="service-duration">⏱ ${s.duracaoMin} min ${vincPrds ? `• ${vincPrds} prod.` : ""}</span>
                  <button type="button" class="btn btn-primary btn-sm" onclick="app.addServicoAoPDV('${s.id}')">+ Adicionar</button>
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;

    // Eventos da área central do PDV
    document.getElementById("pdvServiceSearch").oninput = (e) => {
      this.searchQuery = e.target.value;
      this.renderPDV();
    };
    main.querySelectorAll(".cat-pill").forEach((btn) => {
      btn.onclick = () => {
        this.selectedCategory = btn.dataset.cat;
        this.renderPDV();
      };
    });

    this.renderPDVCheckout(checkout);
  }

  renderPDVCheckout(checkout) {
    const resumoCli = this.getClienteResumoFinanceiro(this.posCart.clienteId);
    const totais = this.calcularTotaisPDV();

    checkout.innerHTML = `
      <div class="checkout-header">
        <h3>Atendimento / Caixa</h3>
        <button type="button" class="btn btn-sm btn-secondary" onclick="app.limparPDV()">Limpar</button>
      </div>

      <div class="checkout-modes">
        ${["Salão", "Agendado", "Pacote"]
          .map(
            (m) =>
              `<button type="button" class="mode-pill ${this.posCart.modoAtendimento === m ? "active" : ""}" onclick="app.setModoPDV('${m}')">${m}</button>`
          )
          .join("")}
      </div>

      <!-- Integração com CLIENT PORTFOLIO -->
      <div class="client-box">
        <div class="field">
          <label>Cliente (CLIENT PORTFOLIO — Obrigatório)</label>
          <input list="clientesDatalist" id="pdvClientSearchInput" placeholder="Digite nome ou telefone para buscar..." value="${
            resumoCli ? escapeHTML(resumoCli.cliente.nome) : ""
          }" />
          <datalist id="clientesDatalist">
            ${this.state.clientes
              .filter((c) => c.ativa !== false)
              .map((c) => `<option value="${escapeHTML(c.nome)}" data-id="${c.id}">${escapeHTML(c.telefone)}</option>`)
              .join("")}
          </datalist>
        </div>

        <div class="grid-2" style="margin-top:8px">
          <div class="field">
            <label>Selecionar Cliente</label>
            <select id="pdvClientSelect">
              <option value="">-- Selecione --</option>
              ${this.state.clientes
                .filter((c) => c.ativa !== false)
                .map(
                  (c) =>
                    `<option value="${c.id}" ${this.posCart.clienteId === c.id ? "selected" : ""}>${escapeHTML(c.nome)}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="field">
            <label>Profissional</label>
            <select id="pdvProfSelect">
              ${this.state.profissionais
                .filter((p) => p.ativa)
                .map(
                  (p) =>
                    `<option value="${p.id}" ${this.posCart.profissionalId === p.id ? "selected" : ""}>${escapeHTML(p.apelido)} (${p.percentualComissao}%)</option>`
                )
                .join("")}
            </select>
          </div>
        </div>

        ${
          resumoCli
            ? `
          <div class="client-summary-card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong>${escapeHTML(resumoCli.cliente.nome)}</strong>
              <button type="button" class="btn btn-sm btn-secondary" onclick="app.verHistoricoCliente('${resumoCli.cliente.id}')">Ver Ficha</button>
            </div>
            <span class="muted">${escapeHTML(resumoCli.cliente.telefone)}</span>
            <div class="client-kpis">
              <div class="client-kpi-mini"><small>Agend.</small><strong>${resumoCli.totalAgendamentos}</strong></div>
              <div class="client-kpi-mini"><small>Pago</small><strong>${formatBRL(resumoCli.totalPago)}</strong></div>
              <div class="client-kpi-mini"><small>Pendente</small><strong style="color:${
                resumoCli.saldoPendente > 0 ? "var(--danger)" : "var(--success)"
              }">${formatBRL(resumoCli.saldoPendente)}</strong></div>
            </div>
            ${
              resumoCli.agendamentoAtivo
                ? `<div class="badge badge-success" style="margin-top:4px">Sinal/Reserva identificada: ${formatBRL(
                    resumoCli.agendamentoAtivo.reservaValor
                  )}</div>`
                : ""
            }
          </div>
        `
            : `<small class="muted" style="display:block;margin-top:6px">Selecione uma cliente cadastrada no CLIENT PORTFOLIO para habilitar a finalização.</small>`
        }
      </div>

      <!-- Itens/Serviços Adicionados -->
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <strong style="font-size:13px">Serviços Selecionados (${this.posCart.itens.length})</strong>
          <button type="button" class="btn btn-sm btn-dark" onclick="app.abrirNovoAgendamentoDoPDV()">+ Agendar</button>
        </div>
        <div class="cart-items-list">
          ${
            this.posCart.itens.length
              ? this.posCart.itens
                  .map(
                    (it, idx) => `
                  <div class="cart-item-row">
                    <div class="cart-item-info">
                      <strong>${escapeHTML(it.nome)}</strong>
                      <small>${formatBRL(it.valor)} • ${it.duracaoMin} min</small>
                    </div>
                    <div class="cart-qty-controls">
                      <button type="button" class="qty-btn" onclick="app.alterarQtdItemPDV(${idx}, -1)">-</button>
                      <strong>${it.qtd}</strong>
                      <button type="button" class="qty-btn" onclick="app.alterarQtdItemPDV(${idx}, 1)">+</button>
                    </div>
                  </div>
                `
                  )
                  .join("")
              : `<div class="muted" style="text-align:center;padding:16px;border:1px dashed var(--border);border-radius:12px">Clique em "+ Adicionar" nos serviços ao lado.</div>`
          }
        </div>
      </div>

      <!-- Resumo de Valores, Entrada e Saldo Restante -->
      <div class="totals-box">
        <div class="total-line"><span>Valor Total dos Serviços</span><strong>${formatBRL(totais.subtotal)}</strong></div>
        <div class="total-line" style="align-items:center">
          <span>Entrada / Reserva já paga (R$)</span>
          <input type="number" step="0.01" min="0" id="pdvEntradaInput" style="width:95px;padding:4px 8px;text-align:right" value="${Number(
            this.posCart.entradaJaPaga || 0
          ).toFixed(2)}" />
        </div>
        <div class="total-line grand"><span>Saldo Restante</span><span>${formatBRL(totais.saldoRestante)}</span></div>
      </div>

      <!-- Múltiplas Formas de Pagamento -->
      <div class="payments-section">
        <strong style="font-size:12px">Formas de Pagamento (Múltipla Escolha)</strong>
        <div class="payment-chips">
          ${FORMAS_PAGAMENTO_PDV.map(
            (fp) => `<button type="button" class="pay-chip" onclick="app.addFormaPagamentoPDV('${fp}')">+ ${fp}</button>`
          ).join("")}
        </div>

        <div id="pdvPaymentsList">
          ${
            this.posCart.pagamentos.length
              ? this.posCart.pagamentos
                  .map(
                    (p, idx) => `
                  <div class="payment-split-row">
                    <select onchange="app.atualizarFormaPagamentoPDV(${idx}, this.value)">
                      ${FORMAS_PAGAMENTO_PDV.map(
                        (fp) => `<option value="${fp}" ${p.forma === fp ? "selected" : ""}>${fp}</option>`
                      ).join("")}
                    </select>
                    <input type="number" step="0.01" min="0" value="${Number(p.valor).toFixed(2)}" onchange="app.atualizarValorPagamentoPDV(${idx}, this.value)" />
                    <button type="button" class="btn btn-sm btn-danger" style="padding:4px 7px" onclick="app.removerPagamentoPDV(${idx})">✕</button>
                  </div>
                `
                  )
                  .join("")
              : `<small class="muted">Clique nas formas acima para adicionar um ou mais pagamentos.</small>`
          }
        </div>

        <div style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--border);font-size:12px">
          <div class="total-line"><span>Total Pago:</span><strong style="color:var(--success)">${formatBRL(totais.totalPagoNestaVenda)}</strong></div>
          <div class="total-line"><span>Saldo Pendente:</span><strong style="color:${
            totais.faltaPagar > 0 ? "var(--danger)" : "var(--ink-muted)"
          }">${formatBRL(totais.faltaPagar)}</strong></div>
        </div>
      </div>

      <button type="button" class="btn btn-primary btn-full" style="padding:13px;font-size:14px" onclick="app.abrirConfirmacaoFinalizacaoPDV()">
        Finalizar Atendimento
      </button>
    `;

    // Bindings do Checkout
    const cliSelect = document.getElementById("pdvClientSelect");
    const cliSearch = document.getElementById("pdvClientSearchInput");
    const profSelect = document.getElementById("pdvProfSelect");
    const entradaInput = document.getElementById("pdvEntradaInput");

    cliSelect.onchange = (e) => {
      this.selecionarClienteNoPDV(e.target.value);
    };

    cliSearch.onchange = (e) => {
      const val = e.target.value.trim().toLowerCase();
      const found = this.state.clientes.find(
        (c) => c.nome.toLowerCase() === val || c.telefone.toLowerCase().includes(val)
      );
      if (found) {
        this.selecionarClienteNoPDV(found.id);
      } else if (!val) {
        this.selecionarClienteNoPDV("");
      }
    };

    profSelect.onchange = (e) => {
      this.posCart.profissionalId = e.target.value;
    };

    entradaInput.onchange = (e) => {
      this.posCart.entradaJaPaga = Math.max(0, Number(e.target.value || 0));
      this.renderPDVCheckout(checkout);
    };
  }

  selecionarClienteNoPDV(clienteId) {
    this.posCart.clienteId = clienteId;
    const resumo = this.getClienteResumoFinanceiro(clienteId);
    if (resumo?.agendamentoAtivo) {
      this.posCart.entradaJaPaga = Number(resumo.agendamentoAtivo.reservaValor || 0);
      this.posCart.agendamentoVinculadoId = resumo.agendamentoAtivo.id;
      if (resumo.agendamentoAtivo.profissionalId) {
        this.posCart.profissionalId = resumo.agendamentoAtivo.profissionalId;
      }
    } else {
      this.posCart.entradaJaPaga = 0;
      this.posCart.agendamentoVinculadoId = "";
    }
    this.renderPDVCheckout(document.getElementById("posCheckoutPanel"));
  }

  setModoPDV(modo) {
    this.posCart.modoAtendimento = modo;
    this.renderPDVCheckout(document.getElementById("posCheckoutPanel"));
  }

  addServicoAoPDV(servicoId) {
    const srv = this.state.servicos.find((s) => s.id === servicoId);
    if (!srv) return;
    const existing = this.posCart.itens.find((it) => it.servicoId === servicoId);
    if (existing) {
      existing.qtd += 1;
    } else {
      this.posCart.itens.push({
        servicoId: srv.id,
        nome: srv.nome,
        valor: Number(srv.valorPadrao),
        duracaoMin: Number(srv.duracaoMin),
        qtd: 1
      });
    }
    this.toast(`${srv.nome} adicionado ao atendimento.`, "success");
    this.renderPDVCheckout(document.getElementById("posCheckoutPanel"));
  }

  alterarQtdItemPDV(idx, delta) {
    const item = this.posCart.itens[idx];
    if (!item) return;
    item.qtd += delta;
    if (item.qtd <= 0) {
      this.posCart.itens.splice(idx, 1);
    }
    this.renderPDVCheckout(document.getElementById("posCheckoutPanel"));
  }

  addFormaPagamentoPDV(forma) {
    const totais = this.calcularTotaisPDV();
    const valorSugerido = totais.faltaPagar > 0 ? totais.faltaPagar : 0;
    this.posCart.pagamentos.push({ forma, valor: valorSugerido });
    this.renderPDVCheckout(document.getElementById("posCheckoutPanel"));
  }

  atualizarFormaPagamentoPDV(idx, novaForma) {
    if (this.posCart.pagamentos[idx]) {
      this.posCart.pagamentos[idx].forma = novaForma;
      this.renderPDVCheckout(document.getElementById("posCheckoutPanel"));
    }
  }

  atualizarValorPagamentoPDV(idx, novoValor) {
    if (this.posCart.pagamentos[idx]) {
      this.posCart.pagamentos[idx].valor = Math.max(0, Number(novoValor || 0));
      this.renderPDVCheckout(document.getElementById("posCheckoutPanel"));
    }
  }

  removerPagamentoPDV(idx) {
    this.posCart.pagamentos.splice(idx, 1);
    this.renderPDVCheckout(document.getElementById("posCheckoutPanel"));
  }

  limparPDV() {
    this.posCart = {
      clienteId: "",
      profissionalId: this.state.profissionais[0]?.id || "",
      agendamentoVinculadoId: "",
      modoAtendimento: "Salão",
      itens: [],
      entradaJaPaga: 0,
      pagamentos: []
    };
    this.renderPDVCheckout(document.getElementById("posCheckoutPanel"));
  }

  abrirNovoAgendamentoDoPDV() {
    const primeiroSrv = this.posCart.itens[0]?.servicoId || null;
    this.openAgendamentoModal(null, {
      clienteId: this.posCart.clienteId || null,
      profissionalId: this.posCart.profissionalId || null,
      servicoId: primeiroSrv
    });
  }

  abrirConfirmacaoFinalizacaoPDV() {
    if (!this.posCart.clienteId) {
      this.toast("Regra obrigatória: selecione uma cliente cadastrada no CLIENT PORTFOLIO antes de finalizar.", "error");
      return;
    }
    if (!this.posCart.itens.length) {
      this.toast("Adicione ao menos um serviço ao atendimento.", "error");
      return;
    }

    const cli = this.state.clientes.find((c) => c.id === this.posCart.clienteId);
    const pro = this.state.profissionais.find((p) => p.id === this.posCart.profissionalId);
    const totais = this.calcularTotaisPDV();

    const listaPagamentosHTML = this.posCart.pagamentos.length
      ? this.posCart.pagamentos
          .map((p) => `<li><strong>${escapeHTML(p.forma)}:</strong> ${formatBRL(p.valor)}</li>`)
          .join("")
      : `<li class="muted">Nenhum pagamento imediato informado (saldo será registrado como pendente).</li>`;

    this.openModal({
      title: "Conferência e Finalização do Atendimento",
      bodyHTML: `
        <div class="stack-md">
          <div class="card" style="background:var(--gold-cream-soft)">
            <p style="margin:0"><strong>Cliente:</strong> ${escapeHTML(cli?.nome || "-")}</p>
            <p style="margin:4px 0 0"><strong>Profissional:</strong> ${escapeHTML(pro?.apelido || "-")}</p>
          </div>

          <div>
            <strong>Serviços realizados:</strong>
            <ul>
              ${this.posCart.itens
                .map((it) => `<li>${it.qtd}x ${escapeHTML(it.nome)} — ${formatBRL(it.valor * it.qtd)}</li>`)
                .join("")}
            </ul>
          </div>

          <div class="totals-box">
            <div class="total-line"><span>Valor Total:</span><strong>${formatBRL(totais.subtotal)}</strong></div>
            <div class="total-line"><span>Entrada / Reserva já paga:</span><strong>${formatBRL(totais.entradaPaga)}</strong></div>
            <div class="total-line"><span>Saldo Restante:</span><strong>${formatBRL(totais.saldoRestante)}</strong></div>
            <div class="total-line"><span>Total Pago agora:</span><strong style="color:var(--success)">${formatBRL(totais.totalPagoNestaVenda)}</strong></div>
            <div class="total-line grand"><span>Valor Pendente (Saldo Devedor):</span><span style="color:${
              totais.faltaPagar > 0 ? "var(--danger)" : "var(--success)"
            }">${formatBRL(totais.faltaPagar)}</span></div>
          </div>

          <div>
            <strong>Formas de pagamento utilizadas:</strong>
            <ul>${listaPagamentosHTML}</ul>
          </div>
        </div>
      `,
      footerHTML: `
        <button type="button" class="btn btn-secondary" onclick="app.closeModal()">Voltar e Editar</button>
        <button type="button" class="btn btn-primary" onclick="app.confirmarFinalizacaoPDV()">Confirmar e Registrar</button>
      `
    });
  }

  confirmarFinalizacaoPDV() {
    const cli = this.state.clientes.find((c) => c.id === this.posCart.clienteId);
    const pro = this.state.profissionais.find((p) => p.id === this.posCart.profissionalId);
    const totais = this.calcularTotaisPDV();
    const hoje = this.state.meta.referenceDate;
    const atdId = uid("atd");

    const servicosIds = [];
    this.posCart.itens.forEach((it) => {
      for (let i = 0; i < it.qtd; i++) servicosIds.push(it.servicoId);
      // Baixa automática de produtos vinculados ao serviço no estoque
      const srv = this.state.servicos.find((s) => s.id === it.servicoId);
      (srv?.produtosUtilizados || []).forEach((prdId) => {
        const prd = this.state.produtos.find((p) => p.id === prdId);
        if (prd && prd.quantidade > 0) {
          prd.quantidade = Math.max(0, prd.quantidade - it.qtd);
          this.state.movimentacoesEstoque.unshift({
            id: uid("est"),
            produtoId: prd.id,
            data: hoje,
            delta: -it.qtd,
            motivo: `Consumo PDV — ${srv.nome}`,
            responsavel: pro?.apelido || "PDV"
          });
        }
      });
    });

    const srvNomes = this.posCart.itens.map((it) => `${it.qtd}x ${it.nome}`).join(", ");

    const registroAtendimento = {
      id: atdId,
      data: hoje,
      profissionalId: pro?.id || "",
      clienteId: cli.id,
      servicosIds,
      quantidadeServicos: servicosIds.length,
      valorSugerido: totais.subtotal,
      valorFinal: totais.subtotal,
      taxaReserva: totais.entradaPaga,
      restante: totais.saldoRestante,
      reservaPaga: totais.entradaPaga > 0,
      pagamentos: [...this.posCart.pagamentos],
      formaPagamento: this.posCart.pagamentos.map((p) => p.forma).join(" + ") || "Pagamento pendente",
      totalPago: totais.totalPagoNestaVenda + totais.entradaPaga,
      valorPendente: totais.faltaPagar,
      observacoes: `Finalizado via PDV (${this.posCart.modoAtendimento})`,
      aprovado: true
    };

    this.state.atendimentos.unshift(registroAtendimento);

    // Atualiza agendamento vinculado se houver
    if (this.posCart.agendamentoVinculadoId) {
      const agd = this.state.agendamentos.find((a) => a.id === this.posCart.agendamentoVinculadoId);
      if (agd) agd.situacao = "Concluído";
    }

    // Lança cada forma de pagamento efetiva no Fluxo de Caixa
    this.posCart.pagamentos.forEach((p, idx) => {
      if (p.forma !== "Pagamento pendente" && Number(p.valor) > 0) {
        this.registrarMovimentoFinanceiro({
          tipo: "entrada",
          data: hoje,
          descricao: `PDV (${srvNomes}) — ${cli.nome} [${p.forma}]`,
          categoria: "Atendimento PDV",
          formaPagamento: p.forma,
          valor: Number(p.valor),
          referenciaId: `${atdId}_pag_${idx}`
        });
      }
    });

    // Registra comissão da profissional
    if (pro) {
      const pct = Number(pro.percentualComissao || 0);
      const comCalc = this.calcularComissaoIndividual(totais.subtotal, "percentual", pct);
      this.state.comissoes.unshift({
        id: uid("com"),
        atendimentoId: atdId,
        data: hoje,
        profissionalId: pro.id,
        profissionalNome: pro.apelido,
        clienteNome: cli.nome,
        servicoNome: srvNomes,
        producao: totais.subtotal,
        tipoComissao: "percentual",
        valorConfig: pct,
        percentual: pct,
        regraDescricao: `${pct}%`,
        comissao: comCalc.comissao,
        parteSalao: comCalc.empresa,
        paga: false,
        dataPagamento: null
      });
    }

    this.store.save();
    this.closeModal(true);
    this.limparPDV();
    this.toast(
      totais.faltaPagar > 0
        ? `Atendimento registrado com saldo pendente de ${formatBRL(totais.faltaPagar)} no CLIENT PORTFOLIO.`
        : "Atendimento finalizado e sincronizado com Caixa, Comissões e CLIENT PORTFOLIO!",
      "success"
    );
  }

  // ==========================================================================
  // ROTEAMENTO DOS MÓDULOS ADMINISTRATIVOS (ACESSÍVEIS PELA ENGRENAGEM ⚙️)
  // ==========================================================================
  renderSubModule(route) {
    const main = document.getElementById("mainWorkspace");
    const map = {
      inicio: () => this.renderInicio(main),
      agenda: () => this.renderAgenda(main),
      clientes: () => this.renderClientes(main),
      profissionais: () => this.renderProfissionais(main),
      servicos: () => this.renderServicos(main),
      atendimento: () => this.renderRegistrarAtendimento(main),
      comissoes: () => this.renderComissoes(main),
      caixa: () => this.renderFluxoCaixa(main),
      produtos: () => this.renderProdutosEServicos(main),
      estoque: () => this.renderEstoque(main),
      relatorios: () => this.renderRelatorios(main),
      configuracoes: () => this.renderConfiguracoes(main),
      "como-usar": () => this.renderComoUsar(main)
    };
    (map[route] || map.inicio)();
  }

  renderModuleHeader(title, subtitle, extraButtonsHTML = "") {
    return `
      <div class="pos-header">
        <div>
          <span class="pos-date">CENTRAL ADMINISTRATIVA INTEGRADA</span>
          <h1 class="pos-brand-title">${escapeHTML(title)}</h1>
          <small class="muted">${escapeHTML(subtitle)}</small>
        </div>
        <div class="filter-group">
          ${extraButtonsHTML}
          <button type="button" class="btn btn-primary" onclick="app.navigate('pdv')">← Voltar ao Caixa (PDV)</button>
        </div>
      </div>
    `;
  }

  // 01. INÍCIO
  renderInicio(container) {
    const hoje = this.state.meta.referenceDate;
    const agdHoje = this.state.agendamentos.filter((a) => a.data === hoje && a.situacao !== "Cancelado");
    const reservasPend = this.state.agendamentos.filter((a) => a.reservaValor > 0 && !a.reservaPaga && a.situacao !== "Cancelado");
    const pendentesClientes = this.state.atendimentos.reduce((s, t) => s + Number(t.valorPendente || 0), 0);
    const entradasHoje = this.state.movimentacoesFinanceiras
      .filter((m) => m.data === hoje && m.tipo === "entrada")
      .reduce((s, m) => s + Number(m.valor || 0), 0);

    container.innerHTML = `
      ${this.renderModuleHeader("Início — Visão Geral", "Resumo operacional sincronizado com o PDV")}
      <div class="kpi-grid">
        <div class="kpi-card"><span class="kpi-label">Agendamentos Hoje</span><span class="kpi-value">${agdHoje.length}</span></div>
        <div class="kpi-card"><span class="kpi-label">Reservas Pendentes</span><span class="kpi-value">${reservasPend.length}</span></div>
        <div class="kpi-card"><span class="kpi-label">Saldos Pendentes (Clientes)</span><span class="kpi-value">${formatBRL(pendentesClientes)}</span></div>
        <div class="kpi-card"><span class="kpi-label">Recebido Hoje</span><span class="kpi-value">${formatBRL(entradasHoje)}</span></div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Agenda do Dia (${hoje})</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Hora</th><th>Cliente</th><th>Profissional</th><th>Serviço</th><th>Situação</th></tr></thead>
            <tbody>
              ${agdHoje
                .map((a) => {
                  const c = this.state.clientes.find((x) => x.id === a.clienteId);
                  const p = this.state.profissionais.find((x) => x.id === a.profissionalId);
                  const s = this.state.servicos.find((x) => x.id === a.servicoId);
                  return `<tr><td><strong>${a.horaInicio}</strong></td><td>${escapeHTML(c?.nome || "-")}</td><td>${escapeHTML(p?.apelido || "-")}</td><td>${escapeHTML(s?.nome || "-")}</td><td><span class="badge badge-neutral">${escapeHTML(a.situacao)}</span></td></tr>`;
                })
                .join("") || `<tr><td colspan="5" class="muted">Sem agendamentos hoje.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 02. AGENDA COMPLETA (OUR SCHEDULE)
  renderAgenda(container) {
    const profOptions = this.state.profissionais
      .map((p) => `<option value="${p.id}" ${this.agendaProfFilter === p.id ? "selected" : ""}>${escapeHTML(p.apelido)}</option>`)
      .join("");
    const sitOptions = SITUACOES_AGENDA.map(
      (s) => `<option value="${s}" ${this.agendaSitFilter === s ? "selected" : ""}>${s}</option>`
    ).join("");

    const filtrados = this.state.agendamentos.filter((a) => {
      if (this.agendaProfFilter !== "all" && a.profissionalId !== this.agendaProfFilter) return false;
      if (this.agendaSitFilter !== "all" && a.situacao !== this.agendaSitFilter) return false;
      if (this.agendaView === "diaria") return a.data === this.agendaDate;
      if (this.agendaView === "mensal") return a.data.slice(0, 7) === this.agendaDate.slice(0, 7);
      const base = new Date(`${this.agendaDate}T12:00:00`).getTime();
      const cur = new Date(`${a.data}T12:00:00`).getTime();
      return cur >= base && cur < base + 7 * 86400000;
    });

    const slots = this.gerarSlotsDia(this.agendaDate, this.agendaProfFilter);

    container.innerHTML = `
      ${this.renderModuleHeader(
        "Agenda — OUR SCHEDULE",
        "Visualização diária, semanal e mensal sincronizada com o PDV",
        `<button type="button" class="btn btn-dark" onclick="app.openAgendamentoModal()">+ Novo Agendamento</button>`
      )}
      <div class="card">
        <div class="toolbar">
          <div class="filter-group">
            <button type="button" class="btn btn-sm ${this.agendaView === "diaria" ? "btn-primary" : "btn-secondary"}" onclick="app.setAgendaView('diaria')">Diária</button>
            <button type="button" class="btn btn-sm ${this.agendaView === "semanal" ? "btn-primary" : "btn-secondary"}" onclick="app.setAgendaView('semanal')">Semanal</button>
            <button type="button" class="btn btn-sm ${this.agendaView === "mensal" ? "btn-primary" : "btn-secondary"}" onclick="app.setAgendaView('mensal')">Mensal</button>
            <input type="date" value="${this.agendaDate}" onchange="app.setAgendaDate(this.value)" />
          </div>
          <div class="filter-group">
            <select onchange="app.setAgendaProf(this.value)"><option value="all">Todas profissionais</option>${profOptions}</select>
            <select onchange="app.setAgendaSit(this.value)"><option value="all">Todas situações</option>${sitOptions}</select>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Data / Hora</th><th>Cliente</th><th>Profissional</th><th>Serviço</th><th>Valor</th><th>Comissão</th><th>Reserva</th><th>Situação</th><th>Ações</th></tr></thead>
            <tbody>
              ${filtrados
                .map((a) => {
                  const cli = this.state.clientes.find((c) => c.id === a.clienteId);
                  const pro = this.state.profissionais.find((p) => p.id === a.profissionalId);
                  const srv = this.state.servicos.find((s) => s.id === a.servicoId);
                  return `<tr>
                    <td>${a.data} • <strong>${a.horaInicio}</strong> (${a.duracaoMin}m)</td>
                    <td>${escapeHTML(cli?.nome || "-")}</td>
                    <td>${escapeHTML(pro?.apelido || "-")}</td>
                    <td>${escapeHTML(srv?.nome || "-")}</td>
                    <td>${formatBRL(a.valor)}</td>
                    <td>${formatBRL(a.comissaoValor)} <small class="muted">(Salão: ${formatBRL(a.valorEmpresa)})</small></td>
                    <td>${formatBRL(a.reservaValor)} <span class="badge ${a.reservaPaga ? "badge-success" : "badge-warning"}">${a.reservaPaga ? "Paga" : "Pendente"}</span></td>
                    <td><span class="badge badge-neutral">${escapeHTML(a.situacao)}</span></td>
                    <td>
                      <button type="button" class="btn btn-sm btn-primary" onclick="app.enviarAgendamentoParaPDV('${a.id}')">Abrir no PDV</button>
                      <button type="button" class="btn btn-sm btn-secondary" onclick="app.openAgendamentoModal('${a.id}')">Editar</button>
                      <button type="button" class="btn btn-sm btn-danger" onclick="app.cancelarAgendamento('${a.id}')">Cancelar</button>
                    </td>
                  </tr>`;
                })
                .join("") || `<tr><td colspan="9" class="muted">Nenhum agendamento encontrado.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card" style="margin-top:16px">
        <div class="card-header"><h3>Disponibilidade de Horários (${this.agendaDate})</h3></div>
        <div class="slot-list">${slots.map((s) => `<span class="slot-chip ${s.disponivel ? "free" : "busy"}">${s.hora}</span>`).join("")}</div>
      </div>
    `;
  }

  setAgendaView(v) { this.agendaView = v; this.renderAgenda(document.getElementById("mainWorkspace")); }
  setAgendaDate(d) { this.agendaDate = d || this.state.meta.referenceDate; this.renderAgenda(document.getElementById("mainWorkspace")); }
  setAgendaProf(p) { this.agendaProfFilter = p; this.renderAgenda(document.getElementById("mainWorkspace")); }
  setAgendaSit(s) { this.agendaSitFilter = s; this.renderAgenda(document.getElementById("mainWorkspace")); }

  enviarAgendamentoParaPDV(agdId) {
    const agd = this.state.agendamentos.find((a) => a.id === agdId);
    if (!agd) return;
    const srv = this.state.servicos.find((s) => s.id === agd.servicoId);
    this.posCart = {
      clienteId: agd.clienteId,
      profissionalId: agd.profissionalId,
      agendamentoVinculadoId: agd.id,
      modoAtendimento: "Agendado",
      itens: srv
        ? [{ servicoId: srv.id, nome: srv.nome, valor: Number(agd.valor), duracaoMin: Number(agd.duracaoMin), qtd: 1 }]
        : [],
      entradaJaPaga: agd.reservaPaga ? Number(agd.reservaValor || 0) : 0,
      pagamentos: []
    };
    this.navigate("pdv");
    this.toast("Agendamento carregado no caixa do PDV.", "success");
  }

  openAgendamentoModal(editId = null, defaults = {}) {
    const existing = editId ? this.state.agendamentos.find((a) => a.id === editId) : null;
    const dataInicial = existing?.data || this.agendaDate || this.state.meta.referenceDate;
    const profInicial =
      this.state.profissionais.find((p) => p.id === (existing?.profissionalId || defaults.profissionalId)) ||
      this.state.profissionais[0];
    const srvInicial =
      this.state.servicos.find((s) => s.id === (existing?.servicoId || defaults.servicoId)) ||
      this.state.servicos[0];

    const valorInicial = existing ? Number(existing.valor || 0) : Number(srvInicial?.valorPadrao || 0);
    const duracaoInicial = existing ? Number(existing.duracaoMin || 30) : Number(srvInicial?.duracaoMin || 30);
    const tipoComissaoInicial = existing?.tipoComissao || "percentual";
    const valorComConfigInicial =
      existing?.valorComissaoConfig !== undefined
        ? Number(existing.valorComissaoConfig)
        : Number(profInicial?.percentualComissao ?? 40);

    const calcRes = this.calcularReserva(valorInicial);
    const calcCom = this.calcularComissaoIndividual(valorInicial, tipoComissaoInicial, valorComConfigInicial);

    this.openModal({
      title: existing ? "Editar Agendamento (OUR SCHEDULE)" : "Novo Agendamento (OUR SCHEDULE)",
      bodyHTML: `
        <form id="agdForm" class="stack-md">
          <div class="field">
            <label>Cliente (CLIENT PORTFOLIO)</label>
            <select id="agdCliente" required>
              ${this.state.clientes
                .map(
                  (c) =>
                    `<option value="${c.id}" ${(existing?.clienteId || defaults.clienteId) === c.id ? "selected" : ""}>${escapeHTML(c.nome)} (${escapeHTML(c.telefone)})</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="grid-2">
            <div class="field">
              <label>Profissional Responsável</label>
              <select id="agdProf" required>
                ${this.state.profissionais
                  .filter((p) => p.ativa)
                  .map(
                    (p) =>
                      `<option value="${p.id}" data-pct="${p.percentualComissao}" ${profInicial?.id === p.id ? "selected" : ""}>${escapeHTML(p.apelido)} (${p.percentualComissao}%)</option>`
                  )
                  .join("")}
              </select>
            </div>
            <div class="field">
              <label>Serviço (OUR SERVICES)</label>
              <select id="agdServico" required>
                ${this.state.servicos
                  .filter((s) => s.ativo)
                  .map(
                    (s) =>
                      `<option value="${s.id}" data-valor="${s.valorPadrao}" data-dur="${s.duracaoMin}" ${srvInicial?.id === s.id ? "selected" : ""}>${escapeHTML(s.nome)} — ${formatBRL(s.valorPadrao)} (${s.duracaoMin}m)</option>`
                  )
                  .join("")}
              </select>
            </div>
          </div>
          <div class="grid-4" style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:10px">
            <div class="field"><label>Valor (R$)</label><input type="number" step="0.01" id="agdValorTotal" value="${valorInicial.toFixed(2)}" required /></div>
            <div class="field"><label>Duração (min)</label><input type="number" step="5" id="agdDuracao" value="${duracaoInicial}" required /></div>
            <div class="field"><label>Data</label><input type="date" id="agdData" value="${dataInicial}" required /></div>
            <div class="field"><label>Horário</label><input type="time" id="agdHora" value="${existing?.horaInicio || "09:00"}" required /></div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label>Tipo de Comissão</label>
              <select id="agdTipoComissao">
                <option value="percentual" ${tipoComissaoInicial === "percentual" ? "selected" : ""}>Percentual (%)</option>
                <option value="fixo" ${tipoComissaoInicial === "fixo" ? "selected" : ""}>Valor Fixo (R$)</option>
              </select>
            </div>
            <div class="field">
              <label>Percentual / Valor Comissão</label>
              <input type="number" step="0.01" id="agdValorComissaoConfig" value="${valorComConfigInicial}" required />
            </div>
          </div>
          <div class="totals-box" id="agdPreviewBox">
            <div class="total-line"><span>Valor da Profissional:</span><strong>${formatBRL(calcCom.comissao)}</strong></div>
            <div class="total-line"><span>Valor Restante Empresa:</span><strong>${formatBRL(calcCom.empresa)}</strong></div>
            <div class="total-line"><span>Valor da Reserva (OUR SCHEDULE):</span><strong>${formatBRL(calcRes.reserva)}</strong></div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label>Situação</label>
              <select id="agdSit">${SITUACOES_AGENDA.map((s) => `<option value="${s}" ${existing?.situacao === s ? "selected" : ""}>${s}</option>`).join("")}</select>
            </div>
            <div class="field">
              <label>Status da Reserva</label>
              <select id="agdReservaPaga">
                <option value="false" ${!existing?.reservaPaga ? "selected" : ""}>Reserva Pendente</option>
                <option value="true" ${existing?.reservaPaga ? "selected" : ""}>Reserva Paga</option>
              </select>
            </div>
          </div>
        </form>
      `,
      footerHTML: `
        <button type="button" class="btn btn-secondary" onclick="app.closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary" form="agdForm">Salvar Agendamento</button>
      `
    });

    const srvSel = document.getElementById("agdServico");
    const proSel = document.getElementById("agdProf");
    const valInp = document.getElementById("agdValorTotal");
    const durInp = document.getElementById("agdDuracao");
    const tipoCom = document.getElementById("agdTipoComissao");
    const valCom = document.getElementById("agdValorComissaoConfig");

    const updatePreview = () => {
      const v = Number(valInp.value || 0);
      const res = this.calcularReserva(v);
      const com = this.calcularComissaoIndividual(v, tipoCom.value, Number(valCom.value || 0));
      document.getElementById("agdPreviewBox").innerHTML = `
        <div class="total-line"><span>Valor da Profissional:</span><strong>${formatBRL(com.comissao)}</strong></div>
        <div class="total-line"><span>Valor Restante Empresa:</span><strong>${formatBRL(com.empresa)}</strong></div>
        <div class="total-line"><span>Valor da Reserva (OUR SCHEDULE):</span><strong>${formatBRL(res.reserva)}</strong></div>
      `;
    };

    srvSel.onchange = () => {
      const opt = srvSel.options[srvSel.selectedIndex];
      valInp.value = Number(opt?.dataset.valor || 0).toFixed(2);
      durInp.value = Number(opt?.dataset.dur || 30);
      updatePreview();
    };
    proSel.onchange = () => {
      const opt = proSel.options[proSel.selectedIndex];
      if (tipoCom.value === "percentual") valCom.value = Number(opt?.dataset.pct || 40);
      updatePreview();
    };
    valInp.oninput = updatePreview;
    tipoCom.onchange = updatePreview;
    valCom.oninput = updatePreview;

    document.getElementById("agdForm").onsubmit = (e) => {
      e.preventDefault();
      const profissionalId = proSel.value;
      const data = document.getElementById("agdData").value;
      const horaInicio = document.getElementById("agdHora").value;
      const duracaoMin = Number(durInp.value || 30);
      const situacao = document.getElementById("agdSit").value;

      if (situacao !== "Cancelado" && this.temConflitoAgendamento({ profissionalId, data, horaInicio, duracaoMin, ignorarId: editId })) {
        this.toast("Conflito de horário detectado para esta profissional.", "error");
        return;
      }

      const valor = Number(valInp.value || 0);
      const { reserva } = this.calcularReserva(valor);
      const comCalc = this.calcularComissaoIndividual(valor, tipoCom.value, Number(valCom.value || 0));

      const rec = {
        id: editId || uid("agd"),
        clienteId: document.getElementById("agdCliente").value,
        profissionalId,
        servicoId: srvSel.value,
        data,
        horaInicio,
        duracaoMin,
        valor,
        tipoComissao: tipoCom.value,
        valorComissaoConfig: Number(valCom.value || 0),
        comissaoValor: comCalc.comissao,
        valorEmpresa: comCalc.empresa,
        situacao,
        reservaValor: reserva,
        reservaPaga: document.getElementById("agdReservaPaga").value === "true",
        observacoes: existing?.observacoes || ""
      };

      if (editId) {
        this.state.agendamentos = this.state.agendamentos.map((a) => (a.id === editId ? rec : a));
      } else {
        this.state.agendamentos.push(rec);
      }
      this.sincronizarAgendamentoFinanceiro(rec);
      this.store.save();
      this.closeModal(true);
      this.toast("Agendamento sincronizado com OUR SCHEDULE e PDV.", "success");
      this.navigate(this.activeRoute);
    };
  }

  async cancelarAgendamento(id) {
    const ok = await this.openConfirm("Cancelar Agendamento", "Deseja cancelar este agendamento?");
    if (!ok) return;
    const agd = this.state.agendamentos.find((a) => a.id === id);
    if (agd) {
      agd.situacao = "Cancelado";
      this.sincronizarAgendamentoFinanceiro(agd);
      this.store.save();
    }
    this.toast("Agendamento cancelado.", "info");
    this.navigate(this.activeRoute);
  }

  // 03. CLIENTES (CLIENT PORTFOLIO)
  renderClientes(container) {
    container.innerHTML = `
      ${this.renderModuleHeader(
        "Clientes — CLIENT PORTFOLIO",
        "Base única compartilhada com o PDV e histórico financeiro completo",
        `<button type="button" class="btn btn-dark" onclick="app.openClienteModal()">+ Nova Cliente</button>`
      )}
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Cliente</th><th>Contato</th><th>Total Pago</th><th>Saldo Pendente</th><th>Ações</th></tr></thead>
            <tbody>
              ${this.state.clientes
                .map((c) => {
                  const res = this.getClienteResumoFinanceiro(c.id);
                  return `<tr>
                    <td><strong>${escapeHTML(c.nome)}</strong><br><small class="muted">${escapeHTML(c.endereco || "")}</small></td>
                    <td>${escapeHTML(c.telefone)}</td>
                    <td><strong>${formatBRL(res?.totalPago || 0)}</strong></td>
                    <td><span class="badge ${res?.saldoPendente > 0 ? "badge-danger" : "badge-success"}">${formatBRL(res?.saldoPendente || 0)}</span></td>
                    <td>
                      <button type="button" class="btn btn-sm btn-primary" onclick="app.iniciarAtendimentoClientePDV('${c.id}')">Atender no PDV</button>
                      <button type="button" class="btn btn-sm btn-secondary" onclick="app.verHistoricoCliente('${c.id}')">Histórico</button>
                      <button type="button" class="btn btn-sm btn-secondary" onclick="app.openClienteModal('${c.id}')">Editar</button>
                      <button type="button" class="btn btn-sm btn-danger" onclick="app.excluirCliente('${c.id}')">Excluir</button>
                    </td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  iniciarAtendimentoClientePDV(clienteId) {
    this.selecionarClienteNoPDV(clienteId);
    this.navigate("pdv");
  }

  openClienteModal(editId = null) {
    const c = editId ? this.state.clientes.find((x) => x.id === editId) : null;
    this.openModal({
      title: c ? "Editar Cliente — CLIENT PORTFOLIO" : "Cadastrar Cliente — CLIENT PORTFOLIO",
      bodyHTML: `
        <form id="cliForm" class="stack-md">
          <div class="field"><label>Nome completo</label><input id="cliNome" value="${escapeHTML(c?.nome || "")}" required /></div>
          <div class="grid-2">
            <div class="field"><label>Telefone</label><input id="cliTel" value="${escapeHTML(c?.telefone || "")}" required /></div>
            <div class="field"><label>WhatsApp</label><input id="cliWa" value="${escapeHTML(c?.whatsapp || "")}" required /></div>
          </div>
          <div class="field"><label>Endereço</label><input id="cliEnd" value="${escapeHTML(c?.endereco || "")}" /></div>
          <div class="field"><label>Observações</label><textarea id="cliObs" rows="2">${escapeHTML(c?.observacoes || "")}</textarea></div>
        </form>
      `,
      footerHTML: `<button type="button" class="btn btn-secondary" onclick="app.closeModal()">Cancelar</button><button type="submit" class="btn btn-primary" form="cliForm">Salvar Cliente</button>`
    });

    document.getElementById("cliForm").onsubmit = (e) => {
      e.preventDefault();
      const rec = {
        id: editId || uid("cli"),
        nome: document.getElementById("cliNome").value.trim(),
        telefone: document.getElementById("cliTel").value.trim(),
        whatsapp: document.getElementById("cliWa").value.trim(),
        nascimento: c?.nascimento || "",
        endereco: document.getElementById("cliEnd").value.trim(),
        observacoes: document.getElementById("cliObs").value.trim(),
        ativa: true
      };
      if (editId) {
        this.state.clientes = this.state.clientes.map((x) => (x.id === editId ? rec : x));
      } else {
        this.state.clientes.push(rec);
      }
      this.store.save();
      this.closeModal(true);
      this.toast("Cadastro sincronizado com CLIENT PORTFOLIO e PDV.", "success");
      this.navigate(this.activeRoute);
    };
  }

  verHistoricoCliente(clienteId) {
    const cli = this.state.clientes.find((c) => c.id === clienteId);
    const agds = this.state.agendamentos.filter((a) => a.clienteId === clienteId);
    const atds = this.state.atendimentos.filter((t) => t.clienteId === clienteId);
    const res = this.getClienteResumoFinanceiro(clienteId);

    this.openModal({
      title: `Ficha Financeira & Histórico — ${cli?.nome || "Cliente"}`,
      bodyHTML: `
        <div class="totals-box">
          <div class="total-line"><span>Total Pago:</span><strong style="color:var(--success)">${formatBRL(res?.totalPago || 0)}</strong></div>
          <div class="total-line"><span>Saldo Devedor Pendente:</span><strong style="color:var(--danger)">${formatBRL(res?.saldoPendente || 0)}</strong></div>
        </div>
        <h4>Agendamentos (${agds.length})</h4>
        <ul>${agds.map((a) => `<li>${a.data} ${a.horaInicio} — ${escapeHTML(a.situacao)} (${formatBRL(a.valor)})</li>`).join("") || "<li class='muted'>Nenhum</li>"}</ul>
        <h4>Atendimentos &amp; Pagamentos (${atds.length})</h4>
        <ul>${atds.map((t) => `<li>${t.data} — Total: ${formatBRL(t.valorFinal)} • Pago: ${formatBRL(t.totalPago)} • Pendente: <strong>${formatBRL(t.valorPendente || 0)}</strong> (${escapeHTML(t.formaPagamento)})</li>`).join("") || "<li class='muted'>Nenhum</li>"}</ul>
      `,
      footerHTML: `<button type="button" class="btn btn-primary" onclick="app.closeModal()">Fechar</button>`
    });
  }

  async excluirCliente(id) {
    const ok = await this.openConfirm("Excluir Cliente", "Confirma a exclusão desta cliente do CLIENT PORTFOLIO?");
    if (!ok) return;
    this.state.clientes = this.state.clientes.filter((c) => c.id !== id);
    this.store.save();
    this.toast("Cliente removida.", "info");
    this.navigate(this.activeRoute);
  }

  // 04. PROFISSIONAIS
  renderProfissionais(container) {
    container.innerHTML = `
      ${this.renderModuleHeader(
        "Profissionais & Comissões",
        "Sincronizado com PDV, Agenda e Relatórios",
        `<button type="button" class="btn btn-dark" onclick="app.openProfissionalModal()">+ Nova Profissional</button>`
      )}
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Profissional</th><th>Comissão</th><th>Periodicidade</th><th>Produção</th><th>Comissões Geradas</th><th>Ações</th></tr></thead>
            <tbody>
              ${this.state.profissionais
                .map((p) => {
                  const coms = this.state.comissoes.filter((c) => c.profissionalId === p.id);
                  const prod = coms.reduce((s, c) => s + Number(c.producao || 0), 0);
                  const totalCom = coms.reduce((s, c) => s + Number(c.comissao || 0), 0);
                  return `<tr>
                    <td><strong>${escapeHTML(p.apelido)}</strong> (${escapeHTML(p.nomeCompleto)})</td>
                    <td>${p.percentualComissao}%</td>
                    <td>${escapeHTML(p.periodicidade)}</td>
                    <td>${formatBRL(prod)}</td>
                    <td><strong>${formatBRL(totalCom)}</strong></td>
                    <td>
                      <button type="button" class="btn btn-sm btn-secondary" onclick="app.openProfissionalModal('${p.id}')">Editar</button>
                      <button type="button" class="btn btn-sm btn-danger" onclick="app.excluirProfissional('${p.id}')">Excluir</button>
                    </td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  openProfissionalModal(editId = null) {
    const p = editId ? this.state.profissionais.find((x) => x.id === editId) : null;
    this.openModal({
      title: p ? "Editar Profissional" : "Cadastrar Profissional",
      bodyHTML: `
        <form id="proForm" class="stack-md">
          <div class="grid-2">
            <div class="field"><label>Apelido</label><input id="proApelido" value="${escapeHTML(p?.apelido || "")}" required /></div>
            <div class="field"><label>Nome Completo</label><input id="proNome" value="${escapeHTML(p?.nomeCompleto || "")}" required /></div>
          </div>
          <div class="grid-3">
            <div class="field"><label>% Comissão</label><input type="number" id="proPct" min="0" max="100" value="${p?.percentualComissao ?? 40}" required /></div>
            <div class="field"><label>Recebimento</label><input id="proRec" value="${escapeHTML(p?.formaRecebimento || "PIX")}" required /></div>
            <div class="field"><label>Periodicidade</label><select id="proPer"><option>Semanal</option><option>Quinzenal</option><option>Mensal</option></select></div>
          </div>
        </form>
      `,
      footerHTML: `<button type="button" class="btn btn-secondary" onclick="app.closeModal()">Cancelar</button><button type="submit" class="btn btn-primary" form="proForm">Salvar</button>`
    });

    document.getElementById("proForm").onsubmit = (e) => {
      e.preventDefault();
      const rec = {
        id: editId || uid("pro"),
        apelido: document.getElementById("proApelido").value.trim(),
        nomeCompleto: document.getElementById("proNome").value.trim(),
        telefone: p?.telefone || "",
        whatsapp: p?.whatsapp || "",
        percentualComissao: Number(document.getElementById("proPct").value),
        formaRecebimento: document.getElementById("proRec").value.trim(),
        periodicidade: document.getElementById("proPer").value,
        especialidades: p?.especialidades || [],
        ativa: true
      };
      if (editId) {
        this.state.profissionais = this.state.profissionais.map((x) => (x.id === editId ? rec : x));
      } else {
        this.state.profissionais.push(rec);
      }
      this.store.save();
      this.closeModal(true);
      this.toast("Profissional salva.", "success");
      this.navigate(this.activeRoute);
    };
  }

  async excluirProfissional(id) {
    const ok = await this.openConfirm("Excluir Profissional", "Confirma a exclusão?");
    if (!ok) return;
    this.state.profissionais = this.state.profissionais.filter((p) => p.id !== id);
    this.store.save();
    this.navigate(this.activeRoute);
  }

  // 05 & 09. PRODUTOS / OUR SERVICES (GESTÃO UNIFICADA DE SERVIÇOS E PRODUTOS)
  renderServicos(container) {
    this.renderProdutosEServicos(container, "servicos");
  }

  renderProdutosEServicos(container, focusTab = "ambos") {
    container.innerHTML = `
      ${this.renderModuleHeader(
        "Produtos / OUR SERVICES",
        "Cadastro único compartilhado entre PDV, Agenda e Estoque",
        `
          <button type="button" class="btn btn-dark" onclick="app.openServicoModal()">+ Novo Serviço</button>
          <button type="button" class="btn btn-secondary" onclick="app.openProdutoModal()">+ Novo Produto</button>
        `
      )}

      <div class="card" style="margin-bottom:18px">
        <div class="card-header"><h3>Serviços Cadastrados (OUR SERVICES)</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Serviço</th><th>Categoria</th><th>Preço</th><th>Duração</th><th>Produtos Utilizados</th><th>Ações</th></tr></thead>
            <tbody>
              ${this.state.servicos
                .map((s) => {
                  const prdsNomes = (s.produtosUtilizados || [])
                    .map((pid) => this.state.produtos.find((p) => p.id === pid)?.nome)
                    .filter(Boolean)
                    .join(", ");
                  return `<tr>
                    <td><strong>${escapeHTML(s.nome)}</strong></td>
                    <td><span class="badge badge-neutral">${escapeHTML(s.categoria)}</span></td>
                    <td><strong>${formatBRL(s.valorPadrao)}</strong></td>
                    <td>${s.duracaoMin} min</td>
                    <td><small class="muted">${escapeHTML(prdsNomes || "Nenhum vinculado")}</small></td>
                    <td>
                      <button type="button" class="btn btn-sm btn-secondary" onclick="app.openServicoModal('${s.id}')">Editar</button>
                      <button type="button" class="btn btn-sm btn-danger" onclick="app.excluirServico('${s.id}')">Excluir</button>
                    </td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>

      ${
        focusTab !== "servicos"
          ? `
        <div class="card">
          <div class="card-header"><h3>Produtos Cadastrados (Compartilhado com Estoque)</h3></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Imagem</th><th>Produto</th><th>Validade</th><th>Estoque</th><th>Informações</th><th>Ações</th></tr></thead>
              <tbody>
                ${this.state.produtos
                  .map(
                    (p) => `<tr>
                      <td>${
                        p.imagemUrl
                          ? `<img src="${escapeHTML(p.imagemUrl)}" class="product-thumb" alt="${escapeHTML(p.nome)}" />`
                          : `<div class="product-thumb" style="display:grid;place-items:center;font-weight:700">✦</div>`
                      }</td>
                      <td><strong>${escapeHTML(p.nome)}</strong><br><small class="muted">${escapeHTML(p.codigo || "")}</small></td>
                      <td>${p.validade || "-"}</td>
                      <td><strong>${p.quantidade} ${escapeHTML(p.unidade || "un")}</strong></td>
                      <td><small class="muted">${escapeHTML(p.informacoesAdicionais || "-")}</small></td>
                      <td>
                        <button type="button" class="btn btn-sm btn-secondary" onclick="app.openProdutoModal('${p.id}')">Editar</button>
                        <button type="button" class="btn btn-sm btn-danger" onclick="app.excluirProduto('${p.id}')">Excluir</button>
                      </td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      `
          : ""
      }
    `;
  }

  openServicoModal(editId = null) {
    const s = editId ? this.state.servicos.find((x) => x.id === editId) : null;
    const prdChecks = this.state.produtos
      .map(
        (p) => `<label style="display:flex;align-items:center;gap:6px;font-weight:400">
          <input type="checkbox" class="srv-prd-chk" value="${p.id}" ${(s?.produtosUtilizados || []).includes(p.id) ? "checked" : ""} />
          <span>${escapeHTML(p.nome)}</span>
        </label>`
      )
      .join("");

    this.openModal({
      title: s ? "Editar Serviço (OUR SERVICES)" : "Cadastrar Novo Serviço",
      bodyHTML: `
        <form id="srvForm" class="stack-md">
          <div class="field"><label>Nome do Serviço</label><input id="srvNome" value="${escapeHTML(s?.nome || "")}" required /></div>
          <div class="grid-3">
            <div class="field"><label>Categoria</label><select id="srvCat">${CATEGORIAS_SERVICO.map((c) => `<option ${s?.categoria === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
            <div class="field"><label>Preço (R$)</label><input type="number" step="0.01" id="srvVal" value="${s?.valorPadrao ?? 50}" required /></div>
            <div class="field"><label>Duração (min)</label><input type="number" step="5" id="srvDur" value="${s?.duracaoMin ?? 45}" required /></div>
          </div>
          <div class="field"><label>URL da Imagem do Serviço (opcional)</label><input id="srvImgUrl" value="${escapeHTML(s?.imagemUrl || "")}" placeholder="https://..." /></div>
          <div class="field">
            <label>Produtos Utilizados no Procedimento</label>
            <div style="border:1px solid var(--border);padding:10px;border-radius:10px;max-height:140px;overflow-y:auto">${prdChecks || "<span class='muted'>Nenhum produto cadastrado.</span>"}</div>
          </div>
        </form>
      `,
      footerHTML: `<button type="button" class="btn btn-secondary" onclick="app.closeModal()">Cancelar</button><button type="submit" class="btn btn-primary" form="srvForm">Salvar Serviço</button>`
    });

    document.getElementById("srvForm").onsubmit = (e) => {
      e.preventDefault();
      const produtosUtilizados = Array.from(document.querySelectorAll(".srv-prd-chk:checked")).map((el) => el.value);
      const rec = {
        id: editId || uid("srv"),
        nome: document.getElementById("srvNome").value.trim(),
        categoria: document.getElementById("srvCat").value,
        descricao: `${document.getElementById("srvNome").value.trim()} — ${document.getElementById("srvCat").value}.`,
        valorPadrao: Number(document.getElementById("srvVal").value),
        duracaoMin: Number(document.getElementById("srvDur").value),
        imagemUrl: document.getElementById("srvImgUrl").value.trim(),
        produtosUtilizados,
        profissionaisHabilitadas: this.state.profissionais.map((p) => p.id),
        ativo: true
      };
      if (editId) {
        this.state.servicos = this.state.servicos.map((x) => (x.id === editId ? rec : x));
      } else {
        this.state.servicos.push(rec);
      }
      this.store.save();
      this.closeModal(true);
      this.toast("Serviço sincronizado com OUR SERVICES e PDV.", "success");
      this.navigate(this.activeRoute);
    };
  }

  async excluirServico(id) {
    const ok = await this.openConfirm("Excluir Serviço", "Deseja excluir este serviço? O histórico de atendimentos anteriores será preservado.");
    if (!ok) return;
    this.state.servicos = this.state.servicos.filter((s) => s.id !== id);
    this.store.save();
    this.toast("Serviço removido.", "info");
    this.navigate(this.activeRoute);
  }

  openProdutoModal(editId = null) {
    const p = editId ? this.state.produtos.find((x) => x.id === editId) : null;
    let uploadedDataUrl = p?.imagemUrl || "";

    this.openModal({
      title: p ? "Editar Produto" : "Cadastrar Produto",
      bodyHTML: `
        <form id="prdForm" class="stack-md">
          <div class="grid-2">
            <div class="field"><label>Nome do Produto</label><input id="prdNome" value="${escapeHTML(p?.nome || "")}" required /></div>
            <div class="field"><label>Data de Validade</label><input type="date" id="prdValidade" value="${p?.validade || ""}" /></div>
          </div>
          <div class="grid-2">
            <div class="field"><label>Imagem por URL de um site</label><input id="prdImgUrl" value="${escapeHTML(p?.imagemUrl || "")}" placeholder="https://..." /></div>
            <div class="field"><label>Ou enviar imagem do dispositivo</label><input type="file" id="prdImgFile" accept="image/*" /></div>
          </div>
          <div class="grid-3">
            <div class="field"><label>Quantidade em Estoque</label><input type="number" id="prdQtd" value="${p?.quantidade ?? 1}" required /></div>
            <div class="field"><label>Estoque Mínimo</label><input type="number" id="prdMin" value="${p?.estoqueMinimo ?? 2}" required /></div>
            <div class="field"><label>Valor Unitário (R$)</label><input type="number" step="0.01" id="prdVenda" value="${p?.valorVenda ?? 20}" /></div>
          </div>
          <div class="field"><label>Informações Adicionais do Produto</label><textarea id="prdInfo" rows="2">${escapeHTML(p?.informacoesAdicionais || "")}</textarea></div>
        </form>
      `,
      footerHTML: `<button type="button" class="btn btn-secondary" onclick="app.closeModal()">Cancelar</button><button type="submit" class="btn btn-primary" form="prdForm">Salvar Produto</button>`
    });

    document.getElementById("prdImgFile").onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedDataUrl = String(reader.result || "");
        document.getElementById("prdImgUrl").value = uploadedDataUrl;
      };
      reader.readAsDataURL(file);
    };

    document.getElementById("prdForm").onsubmit = (e) => {
      e.preventDefault();
      const rec = {
        id: editId || uid("prd"),
        nome: document.getElementById("prdNome").value.trim(),
        categoria: p?.categoria || "Insumo",
        codigo: p?.codigo || `PRD-${Math.floor(100 + Math.random() * 900)}`,
        quantidade: Number(document.getElementById("prdQtd").value),
        unidade: p?.unidade || "un",
        custo: p?.custo || 0,
        valorVenda: Number(document.getElementById("prdVenda").value || 0),
        estoqueMinimo: Number(document.getElementById("prdMin").value || 2),
        validade: document.getElementById("prdValidade").value,
        imagemUrl: document.getElementById("prdImgUrl").value.trim() || uploadedDataUrl,
        informacoesAdicionais: document.getElementById("prdInfo").value.trim(),
        fornecedor: p?.fornecedor || ""
      };
      if (editId) {
        this.state.produtos = this.state.produtos.map((x) => (x.id === editId ? rec : x));
      } else {
        this.state.produtos.push(rec);
      }
      this.store.save();
      this.closeModal(true);
      this.toast("Produto salvo e sincronizado com Estoque e OUR SERVICES.", "success");
      this.navigate(this.activeRoute);
    };
  }

  async excluirProduto(id) {
    const ok = await this.openConfirm("Excluir Produto", "Confirma a exclusão deste produto do catálogo e do estoque?");
    if (!ok) return;
    this.state.produtos = this.state.produtos.filter((p) => p.id !== id);
    this.state.servicos.forEach((s) => {
      s.produtosUtilizados = (s.produtosUtilizados || []).filter((pid) => pid !== id);
    });
    this.store.save();
    this.toast("Produto excluído.", "info");
    this.navigate(this.activeRoute);
  }

  // 06. REGISTRAR ATENDIMENTO (HISTÓRICO DE VENDAS PDV)
  renderRegistrarAtendimento(container) {
    container.innerHTML = `
      ${this.renderModuleHeader(
        "Atendimentos Registrados",
        "Todos os atendimentos finalizados no PDV e pendências financeiras",
        `<button type="button" class="btn btn-dark" onclick="app.navigate('pdv')">+ Novo Atendimento no PDV</button>`
      )}
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Data</th><th>Cliente</th><th>Profissional</th><th>Total</th><th>Pago</th><th>Pendente</th><th>Formas</th></tr></thead>
            <tbody>
              ${this.state.atendimentos
                .map((t) => {
                  const cli = this.state.clientes.find((c) => c.id === t.clienteId);
                  const pro = this.state.profissionais.find((p) => p.id === t.profissionalId);
                  return `<tr>
                    <td>${t.data}</td>
                    <td><strong>${escapeHTML(cli?.nome || "-")}</strong></td>
                    <td>${escapeHTML(pro?.apelido || "-")}</td>
                    <td>${formatBRL(t.valorFinal)}</td>
                    <td style="color:var(--success)"><strong>${formatBRL(t.totalPago || t.valorFinal)}</strong></td>
                    <td><span class="badge ${t.valorPendente > 0 ? "badge-danger" : "badge-success"}">${formatBRL(t.valorPendente || 0)}</span></td>
                    <td>${escapeHTML(t.formaPagamento)}</td>
                  </tr>`;
                })
                .join("") || `<tr><td colspan="7" class="muted">Nenhum atendimento finalizado ainda.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 07. COMISSÕES
  renderComissoes(container) {
    container.innerHTML = `
      ${this.renderModuleHeader("Comissões das Profissionais", "Calculadas automaticamente pelos atendimentos do PDV e Agenda")}
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Data</th><th>Profissional</th><th>Cliente / Serviço</th><th>Produção</th><th>Comissão</th><th>Salão</th><th>Status</th><th>Ação</th></tr></thead>
            <tbody>
              ${this.state.comissoes
                .map(
                  (c) => `<tr>
                    <td>${c.data}</td>
                    <td><strong>${escapeHTML(c.profissionalNome)}</strong></td>
                    <td>${escapeHTML(c.clienteNome)}<br><small class="muted">${escapeHTML(c.servicoNome)}</small></td>
                    <td>${formatBRL(c.producao)}</td>
                    <td><strong>${formatBRL(c.comissao)}</strong></td>
                    <td>${formatBRL(c.parteSalao)}</td>
                    <td><span class="badge ${c.paga ? "badge-success" : "badge-warning"}">${c.paga ? "Paga" : "Pendente"}</span></td>
                    <td>${!c.paga ? `<button type="button" class="btn btn-sm btn-primary" onclick="app.marcarComissaoPaga('${c.id}')">Pagar</button>` : "✓"}</td>
                  </tr>`
                )
                .join("") || `<tr><td colspan="8" class="muted">Nenhuma comissão registrada.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  marcarComissaoPaga(comId) {
    const c = this.state.comissoes.find((x) => x.id === comId);
    if (!c || c.paga) return;
    c.paga = true;
    c.dataPagamento = this.state.meta.referenceDate;
    this.registrarMovimentoFinanceiro({
      tipo: "saida",
      data: c.dataPagamento,
      descricao: `Pagamento de comissão — ${c.profissionalNome}`,
      categoria: "Comissões",
      formaPagamento: "PIX",
      valor: c.comissao,
      referenciaId: `com_pag_${c.id}`
    });
    this.store.save();
    this.toast("Comissão liquidada e lançada no Fluxo de Caixa.", "success");
    this.navigate("comissoes");
  }

  // 08. FLUXO DE CAIXA
  renderFluxoCaixa(container) {
    const entradas = this.state.movimentacoesFinanceiras.filter((m) => m.tipo === "entrada").reduce((s, m) => s + Number(m.valor || 0), 0);
    const saidas = this.state.movimentacoesFinanceiras.filter((m) => m.tipo === "saida").reduce((s, m) => s + Number(m.valor || 0), 0);
    const pendentes = this.state.atendimentos.reduce((s, t) => s + Number(t.valorPendente || 0), 0);

    container.innerHTML = `
      ${this.renderModuleHeader(
        "Fluxo de Caixa",
        "Entradas recebidas, saídas e valores pendentes atualizados pelo PDV",
        `
          <button type="button" class="btn btn-dark" onclick="app.openMovimentoModal('entrada')">+ Nova Entrada</button>
          <button type="button" class="btn btn-danger" onclick="app.openMovimentoModal('saida')">+ Nova Saída</button>
        `
      )}
      <div class="kpi-grid">
        <div class="kpi-card"><span class="kpi-label">Total Recebido</span><span class="kpi-value">${formatBRL(entradas)}</span></div>
        <div class="kpi-card"><span class="kpi-label">Saídas</span><span class="kpi-value">${formatBRL(saidas)}</span></div>
        <div class="kpi-card"><span class="kpi-label">Saldo em Caixa</span><span class="kpi-value">${formatBRL(entradas - saidas)}</span></div>
        <div class="kpi-card"><span class="kpi-label">Valores Pendentes</span><span class="kpi-value" style="color:var(--danger)">${formatBRL(pendentes)}</span></div>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Data</th><th>Descrição</th><th>Forma</th><th>Tipo</th><th>Valor</th></tr></thead>
            <tbody>
              ${this.state.movimentacoesFinanceiras
                .map(
                  (m) => `<tr>
                    <td>${m.data}</td>
                    <td>${escapeHTML(m.descricao)}</td>
                    <td>${escapeHTML(m.formaPagamento)}</td>
                    <td><span class="badge ${m.tipo === "entrada" ? "badge-success" : "badge-danger"}">${m.tipo === "entrada" ? "Entrada" : "Saída"}</span></td>
                    <td><strong>${formatBRL(m.valor)}</strong></td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  openMovimentoModal(tipo) {
    this.openModal({
      title: tipo === "entrada" ? "Nova Entrada no Caixa" : "Nova Saída no Caixa",
      bodyHTML: `
        <form id="movForm" class="stack-md">
          <div class="field"><label>Descrição</label><input id="movDesc" required /></div>
          <div class="grid-2">
            <div class="field"><label>Valor (R$)</label><input type="number" step="0.01" id="movVal" required /></div>
            <div class="field"><label>Forma de Pagamento</label><select id="movPag">${FORMAS_PAGAMENTO_PDV.map((f) => `<option>${f}</option>`).join("")}</select></div>
          </div>
        </form>
      `,
      footerHTML: `<button type="button" class="btn btn-secondary" onclick="app.closeModal()">Cancelar</button><button type="submit" class="btn btn-primary" form="movForm">Salvar</button>`
    });
    document.getElementById("movForm").onsubmit = (e) => {
      e.preventDefault();
      this.state.movimentacoesFinanceiras.unshift({
        id: uid("fin"),
        tipo,
        data: this.state.meta.referenceDate,
        descricao: document.getElementById("movDesc").value.trim(),
        categoria: tipo === "entrada" ? "Avulso" : "Despesa",
        formaPagamento: document.getElementById("movPag").value,
        valor: Number(document.getElementById("movVal").value),
        historico: [{ data: new Date().toISOString(), acao: "Lançamento manual" }]
      });
      this.store.save();
      this.closeModal(true);
      this.navigate("caixa");
    };
  }

  // 10. ESTOQUE
  renderEstoque(container) {
    container.innerHTML = `
      ${this.renderModuleHeader("Controle de Estoque", "Mesma base de produtos utilizada em Produtos / OUR SERVICES e PDV")}
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Produto</th><th>Quantidade</th><th>Mínimo</th><th>Validade</th><th>Ajuste</th></tr></thead>
            <tbody>
              ${this.state.produtos
                .map(
                  (p) => `<tr>
                    <td><strong>${escapeHTML(p.nome)}</strong></td>
                    <td><strong>${p.quantidade} ${escapeHTML(p.unidade || "un")}</strong></td>
                    <td>${p.estoqueMinimo}</td>
                    <td>${p.validade || "-"}</td>
                    <td>
                      <button type="button" class="btn btn-sm btn-secondary" onclick="app.ajustarEstoque('${p.id}', 1)">+1</button>
                      <button type="button" class="btn btn-sm btn-secondary" onclick="app.ajustarEstoque('${p.id}', -1)">-1</button>
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  ajustarEstoque(id, delta) {
    const p = this.state.produtos.find((x) => x.id === id);
    if (!p) return;
    p.quantidade = Math.max(0, p.quantidade + delta);
    this.store.save();
    this.navigate("estoque");
  }

  // 11. RELATÓRIOS
  renderRelatorios(container) {
    const porForma = {};
    this.state.movimentacoesFinanceiras
      .filter((m) => m.tipo === "entrada")
      .forEach((m) => {
        porForma[m.formaPagamento] = (porForma[m.formaPagamento] || 0) + Number(m.valor || 0);
      });

    container.innerHTML = `
      ${this.renderModuleHeader("Relatórios Financeiros", "Consolidado por forma de pagamento, comissões e atendimentos")}
      <div class="card">
        <div class="card-header"><h3>Recebimentos por Forma de Pagamento</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Forma de Pagamento</th><th>Total Recebido</th></tr></thead>
            <tbody>
              ${Object.entries(porForma)
                .map(([fp, val]) => `<tr><td><strong>${escapeHTML(fp)}</strong></td><td>${formatBRL(val)}</td></tr>`)
                .join("") || `<tr><td colspan="2" class="muted">Sem movimentações registradas.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 12. CONFIGURAÇÕES
  renderConfiguracoes(container) {
    const cfg = this.state.configuracoes;
    container.innerHTML = `
      ${this.renderModuleHeader("Configurações do Estúdio", "Identidade visual, taxas de reserva e regras padrão")}
      <div class="card">
        <form id="cfgForm" class="stack-md">
          <div class="grid-2">
            <div class="field"><label>Nome do Estúdio</label><input id="cfgNome" value="${escapeHTML(cfg.nomeSalao)}" required /></div>
            <div class="field"><label>Taxa de Reserva Padrão (%)</label><input type="number" id="cfgTaxa" value="${cfg.taxaReservaPadrao}" required /></div>
          </div>
          <div class="filter-group">
            <button type="submit" class="btn btn-primary">Salvar Configurações</button>
            <button type="button" class="btn btn-secondary" onclick="document.getElementById('logoFileInput').click()">Alterar Logo da Loja</button>
          </div>
        </form>
      </div>
    `;
    document.getElementById("cfgForm").onsubmit = (e) => {
      e.preventDefault();
      cfg.nomeSalao = document.getElementById("cfgNome").value.trim();
      cfg.taxaReservaPadrao = Number(document.getElementById("cfgTaxa").value);
      this.store.save();
      this.renderLogoUI();
      this.toast("Configurações salvas.", "success");
    };
  }

  // 13. COMO USAR
  renderComoUsar(container) {
    container.innerHTML = `
      ${this.renderModuleHeader("Como Usar — Guia Rápido do PDV", "Operação centralizada do estúdio")}
      <div class="grid-2">
        <div class="card"><h3>1. Atendimento no Caixa (PDV)</h3><p class="muted">Selecione a cliente cadastrada no CLIENT PORTFOLIO, adicione um ou mais serviços, informe sinais já pagos, escolha múltiplas formas de pagamento e finalize.</p></div>
        <div class="card"><h3>2. Menu da Engrenagem (⚙️)</h3><p class="muted">Clique no ícone de engrenagem no canto inferior esquerdo para acessar Agenda, Clientes, Profissionais, Serviços, Produtos, Estoque, Comissões, Fluxo de Caixa e Relatórios.</p></div>
      </div>
    `;
  }

  // ==========================================================================
  // EVENTOS GLOBAIS
  // ==========================================================================
  bindGlobalEvents() {
    document.querySelectorAll(".rail-btn[data-route]").forEach((btn) => {
      btn.addEventListener("click", () => this.navigate(btn.dataset.route));
    });

    document.getElementById("gearMenuBtn").addEventListener("click", () => this.toggleGearDrawer(true));
    document.getElementById("closeGearDrawerBtn").addEventListener("click", () => this.toggleGearDrawer(false));
    document.getElementById("gearDrawerBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "gearDrawerBackdrop") this.toggleGearDrawer(false);
    });

    document.querySelectorAll(".gear-link[data-route]").forEach((btn) => {
      btn.addEventListener("click", () => this.navigate(btn.dataset.route));
    });

    document.getElementById("railLogoBtn").addEventListener("click", () => {
      document.getElementById("logoFileInput").click();
    });

    document.getElementById("logoFileInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        this.state.configuracoes.logoDataUrl = String(reader.result || "");
        this.store.save();
        this.renderLogoUI();
        this.toast("Logo atualizada.", "success");
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("modalCloseBtn").addEventListener("click", () => this.closeModal(false));
    document.getElementById("confirmCloseBtn").addEventListener("click", () => this.closeConfirm(false));
    document.getElementById("confirmCancelBtn").addEventListener("click", () => this.closeConfirm(false));
    document.getElementById("confirmOkBtn").addEventListener("click", () => this.closeConfirm(true));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!document.getElementById("confirmBackdrop").classList.contains("hidden")) {
          this.closeConfirm(false);
        } else if (!document.getElementById("modalBackdrop").classList.contains("hidden")) {
          this.closeModal(false);
        } else if (!document.getElementById("gearDrawerBackdrop").classList.contains("hidden")) {
          this.toggleGearDrawer(false);
        }
      }
    });
  }
}

const app = new JBBeautyPOSApp();
window.addEventListener("DOMContentLoaded", () => app.init());