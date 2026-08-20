const form = document.getElementById("formRetirada");
const tabela = document.getElementById("tabelaRetiradas");
const busca = document.getElementById("busca");
const mensagem = document.getElementById("mensagem");
const btnAtualizar = document.getElementById("btnAtualizar");

let retiradas = [];

document.getElementById("data").value = new Date().toISOString().slice(0, 10);

function escapeHtml(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

function formatarData(data) {
  if (!data) return "-";
  const partes = data.slice(0, 10).split("-");
  if (partes.length !== 3) return data;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function atualizarResumo() {
  document.getElementById("totalRegistros").textContent = retiradas.length;

  document.getElementById("totalItens").textContent =
    retiradas.reduce((total, item) => total + Number(item.quantidade || 0), 0);

  const diferentes = new Set(
    retiradas.map(item => String(item.descricao).trim().toLowerCase())
  );

  document.getElementById("totalMateriais").textContent = diferentes.size;
}

function renderizar(lista) {
  atualizarResumo();

  if (!lista.length) {
    tabela.innerHTML = `
      <tr>
        <td colspan="5" class="empty">Nenhuma retirada encontrada.</td>
      </tr>
    `;
    return;
  }

  tabela.innerHTML = lista.map(item => `
    <tr>
      <td><strong>${escapeHtml(item.descricao)}</strong></td>
      <td>${Number(item.quantidade)}</td>
      <td>${escapeHtml(item.local)}</td>
      <td>${formatarData(item.data)}</td>
      <td>
        <button class="btn danger" onclick="excluirRegistro('${item.id}')">
          Excluir
        </button>
      </td>
    </tr>
  `).join("");
}

async function carregar() {
  tabela.innerHTML = `
    <tr>
      <td colspan="5" class="empty">Carregando...</td>
    </tr>
  `;

  try {
    const resposta = await fetch("/api/retiradas");

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.error || "Não foi possível carregar os dados.");
    }

    retiradas = dados;
    renderizar(retiradas);
  } catch (erro) {
    tabela.innerHTML = `
      <tr>
        <td colspan="5" class="empty">${escapeHtml(erro.message)}</td>
      </tr>
    `;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  mensagem.textContent = "Salvando...";

  const dados = {
    descricao: document.getElementById("descricao").value.trim(),
    quantidade: Number(document.getElementById("quantidade").value),
    local: document.getElementById("local").value.trim(),
    data: document.getElementById("data").value
  };

  try {
    const resposta = await fetch("/api/retiradas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(dados)
    });

    const retorno = await resposta.json();

    if (!resposta.ok || retorno.sucesso === false) {
      throw new Error(retorno.error || retorno.erro || "Erro ao registrar retirada.");
    }

    form.reset();
    document.getElementById("data").value =
      new Date().toISOString().slice(0, 10);

    mensagem.textContent = "Retirada registrada com sucesso.";
    await carregar();
  } catch (erro) {
    mensagem.textContent = erro.message;
  }
});

async function excluirRegistro(id) {
  if (!confirm("Deseja realmente excluir este registro?")) return;

  try {
    const resposta = await fetch("/api/retiradas", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ id })
    });

    const retorno = await resposta.json();

    if (!resposta.ok || retorno.sucesso === false) {
      throw new Error(retorno.error || retorno.erro || "Erro ao excluir o registro.");
    }

    await carregar();
  } catch (erro) {
    alert(erro.message);
  }
}

busca.addEventListener("input", () => {
  const termo = busca.value.toLowerCase().trim();

  const filtradas = retiradas.filter(item =>
    String(item.descricao).toLowerCase().includes(termo) ||
    String(item.local).toLowerCase().includes(termo)
  );

  renderizar(filtradas);
});

btnAtualizar.addEventListener("click", carregar);

carregar();
