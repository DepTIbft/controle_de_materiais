const SPREADSHEET_ID = "1VMHfoF9G10kQVBVRdwjhL9SEqSo056NA2i3xy98bfik";
const SHEET_GID = 0;

function obterAba() {
  const planilha = SpreadsheetApp.openById(SPREADSHEET_ID);
  const aba = planilha.getSheetById(SHEET_GID);

  if (!aba) {
    throw new Error("A aba gid=0 não foi encontrada na planilha informada.");
  }

  prepararCabecalho(aba);
  return aba;
}

function prepararCabecalho(aba) {
  const esperado = [
    "ID",
    "Descrição do material",
    "Quantidade",
    "Local",
    "Data",
    "Criado em"
  ];

  const primeiraLinha = aba
    .getRange(1, 1, 1, esperado.length)
    .getValues()[0];

  const vazia = primeiraLinha.every(valor => String(valor).trim() === "");

  if (vazia) {
    aba.getRange(1, 1, 1, esperado.length).setValues([esperado]);
    aba.getRange(1, 1, 1, esperado.length).setFontWeight("bold");
    aba.setFrozenRows(1);
  }
}

function doGet() {
  try {
    const aba = obterAba();
    const ultimaLinha = aba.getLastRow();

    if (ultimaLinha <= 1) {
      return respostaJson([]);
    }

    const dados = aba
      .getRange(2, 1, ultimaLinha - 1, 6)
      .getValues();

    const registros = dados
      .filter(linha => linha[0])
      .map(linha => ({
        id: String(linha[0]),
        descricao: String(linha[1] || ""),
        quantidade: Number(linha[2] || 0),
        local: String(linha[3] || ""),
        data: formatarDataISO(linha[4]),
        criadoEm: linha[5] instanceof Date
          ? Utilities.formatDate(
              linha[5],
              Session.getScriptTimeZone(),
              "yyyy-MM-dd HH:mm:ss"
            )
          : String(linha[5] || "")
      }))
      .reverse();

    return respostaJson(registros);
  } catch (erro) {
    return respostaJson({
      sucesso: false,
      erro: erro.message
    });
  }
}

function doPost(e) {
  try {
    const dados = JSON.parse(e.postData.contents || "{}");

    if (dados.acao === "criar") {
      return criarRegistro(dados);
    }

    if (dados.acao === "excluir") {
      return excluirRegistro(dados.id);
    }

    return respostaJson({
      sucesso: false,
      erro: "Ação inválida."
    });
  } catch (erro) {
    return respostaJson({
      sucesso: false,
      erro: erro.message
    });
  }
}

function criarRegistro(dados) {
  if (
    !dados.descricao ||
    !dados.local ||
    !dados.data ||
    !dados.quantidade ||
    Number(dados.quantidade) <= 0
  ) {
    return respostaJson({
      sucesso: false,
      erro: "Campos obrigatórios não preenchidos."
    });
  }

  const aba = obterAba();

  const id =
    Utilities.getUuid().split("-")[0] +
    "-" +
    new Date().getTime();

  aba.appendRow([
    id,
    dados.descricao,
    Number(dados.quantidade),
    dados.local,
    dados.data,
    new Date()
  ]);

  return respostaJson({
    sucesso: true,
    id: id
  });
}

function excluirRegistro(id) {
  if (!id) {
    return respostaJson({
      sucesso: false,
      erro: "ID não informado."
    });
  }

  const aba = obterAba();
  const ultimaLinha = aba.getLastRow();

  if (ultimaLinha <= 1) {
    return respostaJson({
      sucesso: false,
      erro: "Registro não encontrado."
    });
  }

  const ids = aba
    .getRange(2, 1, ultimaLinha - 1, 1)
    .getValues();

  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      aba.deleteRow(i + 2);

      return respostaJson({
        sucesso: true
      });
    }
  }

  return respostaJson({
    sucesso: false,
    erro: "Registro não encontrado."
  });
}

function formatarDataISO(valor) {
  if (!valor) return "";

  if (valor instanceof Date) {
    return Utilities.formatDate(
      valor,
      Session.getScriptTimeZone(),
      "yyyy-MM-dd"
    );
  }

  const texto = String(valor);

  if (/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    return texto;
  }

  return texto;
}

function respostaJson(objeto) {
  return ContentService
    .createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}
