let diaSelecionado = null;
let atividadeAberta = null;
let periodoProgresso = "mes"; // NOVO: "mes" ou "tudo"
const atividades = JSON.parse(localStorage.getItem("atividades")) || [];

const hoje = new Date();
let ano = hoje.getFullYear();
let mes = hoje.getMonth();

const nomesMeses = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const nomesCategorias = {
  handebol: "Handebol",
  academia: "Academia",
  escola: "Escola",
  trabalho: "Trabalho",
};

function chaveDoDia(dia) {
  return ano + "-" + (mes + 1) + "-" + dia;
}

// Transforma a data do campo de data ("2026-12-05") na nossa chave ("2026-12-5")
function chaveDeInput(valor) {
  const p = valor.split("-");
  return Number(p[0]) + "-" + Number(p[1]) + "-" + Number(p[2]);
}

// Transforma a chave em texto bonito ("5 de dezembro de 2026")
function textoDaData(chave) {
  const p = chave.split("-");
  return (
    Number(p[2]) +
    " de " +
    nomesMeses[Number(p[1]) - 1].toLowerCase() +
    " de " +
    p[0]
  );
}

// Um lugar só pra salvar a lista
function salvarAtividades() {
  localStorage.setItem("atividades", JSON.stringify(atividades));
}

// Situação da atividade (funciona também com as atividades antigas)
function statusDe(atividade) {
  if (atividade.status) {
    return atividade.status;
  }
  return atividade.feita === true ? "feita" : "planejada";
}

// Enfeite na frente do nome
function marcaDe(status) {
  if (status === "feita") {
    return "✅ ";
  }
  if (status === "pulada") {
    return "✖ ";
  }
  return "";
}

// Guarda onde você está (dia e atividade abertos)
function salvarEstado() {
  localStorage.setItem(
    "estado",
    JSON.stringify({
      dia: diaSelecionado,
      aberta: atividades.indexOf(atividadeAberta),
    }),
  );
}

// Lista das atividades do dia selecionado
function mostrarDia() {
  const lista = document.getElementById("lista-dia");
  lista.innerHTML = "";

  const doDia = atividades.filter(function (atividade) {
    return atividade.data === diaSelecionado;
  });

  doDia.forEach(function (atividade) {
    const situacao = statusDe(atividade);

    const item = document.createElement("li");
    item.classList.add(atividade.categoria);

    if (situacao === "feita") {
      item.classList.add("feita");
    }
    if (situacao === "pulada") {
      item.classList.add("pulada");
    }

    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.checked = situacao === "feita";

    caixa.addEventListener("click", function (evento) {
      evento.stopPropagation();
      atividade.status = caixa.checked ? "feita" : "planejada";
      salvarAtividades();
      mostrarDia();
      marcarDias();
    });

    const nome = document.createElement("span");
    nome.textContent =
      (situacao === "pulada" ? "✖ " : "") +
      atividade.titulo +
      (atividade.extra === true ? " (extra)" : "");

    item.appendChild(caixa);
    item.appendChild(nome);

    item.addEventListener("click", function () {
      abrirDetalhe(atividade);
    });

    lista.appendChild(item);
  });
}

// Tela de notas de uma atividade
function abrirDetalhe(atividade) {
  atividadeAberta = atividade;
  document.getElementById("detalhe-titulo").value = atividade.titulo;
  document.getElementById("detalhe-notas").value = atividade.notas || "";
  document.getElementById("detalhe-status").value = statusDe(atividade);
  document.getElementById("detalhe-mover").value = "";

  const etiqueta = document.getElementById("detalhe-categoria");
  etiqueta.textContent = nomesCategorias[atividade.categoria];
  etiqueta.className = "etiqueta " + atividade.categoria;
  document.getElementById("detalhe-data").textContent = textoDaData(
    atividade.data,
  );

  document.getElementById("calendario").hidden = true;
  document.getElementById("cadastro").hidden = true;
  document.getElementById("detalhe").hidden = false;
  salvarEstado();
}

// Janela com tudo o que está escrito no dia (duplo clique)
function abrirVisaoDia(dia) {
  const chave = chaveDoDia(dia);
  const lista = document.getElementById("visao-lista");
  lista.innerHTML = "";

  document.getElementById("visao-titulo").textContent =
    dia + " de " + nomesMeses[mes].toLowerCase() + " de " + ano;

  const doDia = atividades.filter(function (atividade) {
    return atividade.data === chave;
  });

  if (doDia.length === 0) {
    lista.textContent = "Nada escrito neste dia.";
  }

  doDia.forEach(function (atividade) {
    const cartao = document.createElement("div");
    cartao.classList.add("cartao-atividade");

    const topo = document.createElement("button");
    topo.classList.add("cartao-topo", atividade.categoria);

    const nome = document.createElement("span");
    nome.textContent =
      marcaDe(statusDe(atividade)) +
      atividade.titulo +
      (atividade.extra === true ? " (extra)" : "");

    const seta = document.createElement("span");
    seta.textContent = "▸";
    seta.classList.add("seta");

    topo.appendChild(nome);
    topo.appendChild(seta);

    const notas = document.createElement("div");
    notas.classList.add("cartao-notas");
    notas.textContent = atividade.notas || "Sem anotações ainda.";
    notas.hidden = true;

    topo.addEventListener("click", function () {
      notas.hidden = !notas.hidden;
      seta.classList.toggle("aberta");
    });

    cartao.appendChild(topo);
    cartao.appendChild(notas);
    lista.appendChild(cartao);
  });

  document.getElementById("visao-dia").showModal();
}

// NOVO: conta feitas, puladas e extras de uma lista de atividades
function resumoDe(lista) {
  const feitas = lista.filter(function (atividade) {
    return statusDe(atividade) === "feita";
  }).length;

  const puladas = lista.filter(function (atividade) {
    return statusDe(atividade) === "pulada";
  }).length;

  const extras = lista.filter(function (atividade) {
    return atividade.extra === true;
  }).length;

  const porcentagem =
    lista.length === 0 ? 0 : Math.round((feitas / lista.length) * 100);

  return {
    total: lista.length,
    feitas: feitas,
    puladas: puladas,
    extras: extras,
    porcentagem: porcentagem,
  };
}

// NOVO: escreve o resumo em texto
function textoDoResumo(r) {
  if (r.total === 0) {
    return "Nada por aqui ainda.";
  }

  let texto = r.feitas + " de " + r.total + " feitas (" + r.porcentagem + "%)";

  if (r.puladas > 0) {
    texto += " · " + r.puladas + " não fui";
  }
  if (r.extras > 0) {
    texto += " · " + r.extras + " extra(s) incluída(s)";
  }

  return texto;
}

// NOVO: desenha a janela de progresso (geral + uma barra por categoria)
function desenharProgresso() {
  let lista = atividades.filter(function (atividade) {
    return atividade.data;
  });

  if (periodoProgresso === "mes") {
    const prefixo = ano + "-" + (mes + 1) + "-";
    lista = lista.filter(function (atividade) {
      return atividade.data.startsWith(prefixo);
    });
  }

  const geral = resumoDe(lista);
  document.getElementById("geral-texto").textContent = textoDoResumo(geral);
  document.getElementById("geral-barra").style.width = geral.porcentagem + "%";

  const area = document.getElementById("progresso-categorias");
  area.innerHTML = "";

  Object.keys(nomesCategorias).forEach(function (categoria) {
    const daCategoria = lista.filter(function (atividade) {
      return atividade.categoria === categoria;
    });
    const r = resumoDe(daCategoria);

    const bloco = document.createElement("div");
    bloco.classList.add("bloco-progresso");

    const cabecalho = document.createElement("div");
    cabecalho.classList.add("cabecalho-progresso");

    const nome = document.createElement("strong");
    nome.textContent = nomesCategorias[categoria];

    const resumo = document.createElement("span");
    resumo.textContent = textoDoResumo(r);

    cabecalho.appendChild(nome);
    cabecalho.appendChild(resumo);

    const barra = document.createElement("div");
    barra.classList.add("barra");

    const preenchimento = document.createElement("div");
    preenchimento.classList.add("preenchimento", categoria);
    preenchimento.style.width = r.porcentagem + "%";

    barra.appendChild(preenchimento);
    bloco.appendChild(cabecalho);
    bloco.appendChild(barra);
    area.appendChild(bloco);
  });
}

// Bolinhas coloridas nos dias que têm atividades
function marcarDias() {
  document.querySelectorAll(".dia-calendario").forEach(function (botao) {
    const antigas = botao.querySelector(".marcas");
    if (antigas) {
      antigas.remove();
    }

    const doDia = atividades.filter(function (atividade) {
      return atividade.data === botao.dataset.chave;
    });

    if (doDia.length > 0) {
      const marcas = document.createElement("div");
      marcas.classList.add("marcas");

      doDia.forEach(function (atividade) {
        const situacao = statusDe(atividade);
        const bolinha = document.createElement("span");
        bolinha.classList.add("bolinha", atividade.categoria);
        bolinha.classList.toggle("concluida", situacao === "feita");
        bolinha.classList.toggle("pulada", situacao === "pulada");
        marcas.appendChild(bolinha);
      });

      botao.appendChild(marcas);
    }
  });
}

// Botão Adicionar (atividade planejada)
document.getElementById("adicionar").addEventListener("click", function () {
  const categoria = document.getElementById("nova-categoria").value;
  const titulo = document.getElementById("novo-titulo").value.trim();

  if (titulo === "") {
    return;
  }

  atividades.push({
    data: diaSelecionado,
    categoria: categoria,
    titulo: titulo,
    notas: "",
    status: "planejada",
    extra: false,
  });
  salvarAtividades();
  document.getElementById("novo-titulo").value = "";
  mostrarDia();
  marcarDias();
});

// NOVO: botão Registrar extra, abre a janela de escolha
const janelaExtra = document.getElementById("janela-extra");

document.getElementById("botao-extra").addEventListener("click", function () {
  document.getElementById("extra-data").textContent =
    "Dia " + textoDaData(diaSelecionado);
  document.getElementById("extra-titulo").value = "";
  janelaExtra.showModal();
});

document.getElementById("fechar-extra").addEventListener("click", function () {
  janelaExtra.close();
});

// NOVO: cada categoria da janela registra o extra na hora
document.querySelectorAll(".escolha-extra").forEach(function (botao) {
  botao.addEventListener("click", function () {
    const categoria = botao.dataset.categoria;
    const detalhe = document.getElementById("extra-titulo").value.trim();

    atividades.push({
      data: diaSelecionado,
      categoria: categoria,
      titulo: detalhe !== "" ? detalhe : nomesCategorias[categoria],
      notas: "",
      status: "feita",
      extra: true,
    });
    salvarAtividades();

    janelaExtra.close();
    mostrarDia();
    marcarDias();
  });
});

// NOVO: janela de progresso
const janelaProgresso = document.getElementById("janela-progresso");

document
  .getElementById("abrir-progresso")
  .addEventListener("click", function () {
    desenharProgresso();
    janelaProgresso.showModal();
  });

document
  .getElementById("fechar-progresso")
  .addEventListener("click", function () {
    janelaProgresso.close();
  });

document.getElementById("periodo-mes").addEventListener("click", function () {
  periodoProgresso = "mes";
  document.getElementById("periodo-mes").classList.add("ativo");
  document.getElementById("periodo-tudo").classList.remove("ativo");
  desenharProgresso();
});

document.getElementById("periodo-tudo").addEventListener("click", function () {
  periodoProgresso = "tudo";
  document.getElementById("periodo-tudo").classList.add("ativo");
  document.getElementById("periodo-mes").classList.remove("ativo");
  desenharProgresso();
});

// Botão Voltar (tela de notas)
document.getElementById("voltar").addEventListener("click", function () {
  document.getElementById("detalhe").hidden = true;
  document.getElementById("calendario").hidden = false;
  document.getElementById("cadastro").hidden = false;
  atividadeAberta = null;
  mostrarDia();
  marcarDias();
  salvarEstado();
});

// Salvar alterações (título, notas, situação e data), com animação
document.getElementById("salvar-notas").addEventListener("click", function () {
  const campoTitulo = document.getElementById("detalhe-titulo");
  const novoTitulo = campoTitulo.value.trim();

  if (novoTitulo !== "") {
    atividadeAberta.titulo = novoTitulo;
  }
  campoTitulo.value = atividadeAberta.titulo;

  atividadeAberta.notas = document.getElementById("detalhe-notas").value;
  atividadeAberta.status = document.getElementById("detalhe-status").value;

  // Se escolheu uma data nova, move a atividade pra ela
  const campoMover = document.getElementById("detalhe-mover");
  let moveu = false;

  if (campoMover.value !== "") {
    atividadeAberta.data = chaveDeInput(campoMover.value);
    campoMover.value = "";
    moveu = true;
  }

  document.getElementById("detalhe-data").textContent = textoDaData(
    atividadeAberta.data,
  );

  salvarAtividades();

  const botao = document.getElementById("salvar-notas");
  const aviso = document.getElementById("aviso");

  aviso.textContent = moveu
    ? "✅ Movida pra " + textoDaData(atividadeAberta.data) + "!"
    : "✅ Salvo!";

  botao.classList.add("salvo");
  aviso.classList.add("mostrar");

  setTimeout(function () {
    botao.classList.remove("salvo");
    aviso.classList.remove("mostrar");
  }, 2000);
});

// Apagar atividade, passo 1: abre a janela de confirmação
document
  .getElementById("apagar-atividade")
  .addEventListener("click", function () {
    document.getElementById("confirmar-texto").textContent =
      '"' + atividadeAberta.titulo + '" será apagada e não dá pra desfazer.';
    document.getElementById("janela-apagar").showModal();
  });

// Passo 2: Cancelar só fecha a janela
document
  .getElementById("cancelar-apagar")
  .addEventListener("click", function () {
    document.getElementById("janela-apagar").close();
  });

// Passo 3: Confirmar apaga de verdade
document
  .getElementById("confirmar-apagar")
  .addEventListener("click", function () {
    const posicao = atividades.indexOf(atividadeAberta);
    atividades.splice(posicao, 1);
    salvarAtividades();

    atividadeAberta = null;
    salvarEstado();

    document.getElementById("janela-apagar").close();
    document.getElementById("detalhe").hidden = true;
    document.getElementById("calendario").hidden = false;
    document.getElementById("cadastro").hidden = false;
    mostrarDia();
    marcarDias();
  });

// Botão de fechar a janela do dia
document.getElementById("fechar-visao").addEventListener("click", function () {
  document.getElementById("visao-dia").close();
});

// ---------- Configurações: engrenagem e interruptor de tema ----------

const botaoConfig = document.getElementById("botao-config");
const painelConfig = document.getElementById("painel-config");
const interruptor = document.getElementById("modo-escuro");

botaoConfig.addEventListener("click", function () {
  painelConfig.hidden = !painelConfig.hidden;
  botaoConfig.classList.toggle("aberto");
});

function aplicarTema(escuro) {
  document.body.classList.toggle("escuro", escuro);
  interruptor.checked = escuro;
  localStorage.setItem("tema", escuro ? "escuro" : "claro");
}

interruptor.addEventListener("change", function () {
  aplicarTema(interruptor.checked);
});

aplicarTema(localStorage.getItem("tema") === "escuro");

// ---------- Calendário ----------

const grade = document.getElementById("grade-calendario");
const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function desenharCalendario() {
  document.getElementById("titulo-mes").textContent =
    nomesMeses[mes] + " " + ano;
  grade.innerHTML = "";

  diasSemana.forEach(function (nome) {
    const cabecalho = document.createElement("div");
    cabecalho.textContent = nome;
    cabecalho.classList.add("cabecalho-dia");
    grade.appendChild(cabecalho);
  });

  const primeiroDia = new Date(ano, mes, 1).getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();

  for (let i = 0; i < primeiroDia; i++) {
    grade.appendChild(document.createElement("div"));
  }

  for (let dia = 1; dia <= totalDias; dia++) {
    const botaoDia = document.createElement("button");
    botaoDia.textContent = dia;
    botaoDia.classList.add("dia-calendario");

    if (
      dia === hoje.getDate() &&
      mes === hoje.getMonth() &&
      ano === hoje.getFullYear()
    ) {
      botaoDia.classList.add("hoje");
    }

    // Clique simples: seleciona o dia e abre o painel de adicionar
    botaoDia.addEventListener("click", function () {
      diaSelecionado = chaveDoDia(dia);

      document.querySelectorAll(".dia-calendario").forEach(function (botao) {
        botao.classList.remove("selecionado");
      });
      botaoDia.classList.add("selecionado");

      document.getElementById("titulo-dia").textContent =
        dia + " de " + nomesMeses[mes].toLowerCase() + " de " + ano;
      document.getElementById("cadastro").hidden = false;
      mostrarDia();
      salvarEstado();
    });

    // Duplo clique: abre a janela com tudo do dia
    botaoDia.addEventListener("dblclick", function () {
      abrirVisaoDia(dia);
    });

    botaoDia.dataset.chave = chaveDoDia(dia);
    grade.appendChild(botaoDia);
  }

  marcarDias();
}

// Troca de mês (passo = -1 volta, +1 avança)
function mudarMes(passo) {
  mes = mes + passo;

  if (mes < 0) {
    mes = 11;
    ano = ano - 1;
  }
  if (mes > 11) {
    mes = 0;
    ano = ano + 1;
  }

  diaSelecionado = null;
  document.getElementById("cadastro").hidden = true;
  salvarEstado();
  desenharCalendario();
}

document.getElementById("mes-anterior").addEventListener("click", function () {
  mudarMes(-1);
});

document.getElementById("mes-proximo").addEventListener("click", function () {
  mudarMes(1);
});

// ---------- Ao abrir a página ----------

const estado = JSON.parse(localStorage.getItem("estado"));

// Se tinha um dia salvo, volta pro mês dele
if (estado && estado.dia) {
  const partes = estado.dia.split("-");
  ano = Number(partes[0]);
  mes = Number(partes[1]) - 1;
}

desenharCalendario();

if (estado && estado.dia) {
  const botao = document.querySelector(
    '.dia-calendario[data-chave="' + estado.dia + '"]',
  );
  if (botao) {
    botao.click();
  }
}

if (estado && estado.aberta >= 0 && atividades[estado.aberta]) {
  abrirDetalhe(atividades[estado.aberta]);
}