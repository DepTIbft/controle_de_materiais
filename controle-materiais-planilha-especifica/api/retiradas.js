async function chamarAppsScript(payload = null) {
  const url = process.env.APPS_SCRIPT_URL;

  if (!url) {
    throw new Error("APPS_SCRIPT_URL não configurada no Vercel.");
  }

  const opcoes = payload === null
    ? {
        method: "GET",
        redirect: "follow",
        cache: "no-store"
      }
    : {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload),
        redirect: "follow",
        cache: "no-store"
      };

  const resposta = await fetch(url, opcoes);

  if (!resposta.ok) {
    throw new Error("Falha na comunicação com o Google Sheets.");
  }

  return resposta.json();
}

module.exports = async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const dados = await chamarAppsScript();

      if (dados && dados.sucesso === false) {
        return res.status(500).json({
          error: dados.erro || "Erro ao consultar a planilha."
        });
      }

      return res.status(200).json(dados);
    }

    if (req.method === "POST") {
      const { descricao, quantidade, local, data } = req.body || {};

      if (
        !descricao ||
        !local ||
        !data ||
        !Number.isInteger(Number(quantidade)) ||
        Number(quantidade) <= 0
      ) {
        return res.status(400).json({
          error: "Preencha todos os campos corretamente."
        });
      }

      const retorno = await chamarAppsScript({
        acao: "criar",
        descricao: descricao.trim(),
        quantidade: Number(quantidade),
        local: local.trim(),
        data
      });

      return res.status(retorno.sucesso === false ? 400 : 201).json(retorno);
    }

    if (req.method === "DELETE") {
      const { id } = req.body || {};

      if (!id) {
        return res.status(400).json({
          error: "ID não informado."
        });
      }

      const retorno = await chamarAppsScript({
        acao: "excluir",
        id: String(id)
      });

      return res.status(retorno.sucesso === false ? 400 : 200).json(retorno);
    }

    res.setHeader("Allow", ["GET", "POST", "DELETE"]);
    return res.status(405).json({
      error: "Método não permitido."
    });
  } catch (erro) {
    console.error(erro);

    return res.status(500).json({
      error: erro.message || "Erro interno do servidor."
    });
  }
};
