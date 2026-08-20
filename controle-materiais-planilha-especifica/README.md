# Controle de Materiais - Google Sheets

Este projeto já está configurado para utilizar especificamente esta planilha:

https://docs.google.com/spreadsheets/d/1VMHfoF9G10kQVBVRdwjhL9SEqSo056NA2i3xy98bfik/edit?gid=0

ID da planilha:

1VMHfoF9G10kQVBVRdwjhL9SEqSo056NA2i3xy98bfik

Aba utilizada:

gid=0

## Colunas utilizadas

A planilha utiliza as colunas:

A - ID
B - Descrição do material
C - Quantidade
D - Local
E - Data
F - Criado em

Se a primeira linha estiver totalmente vazia, o sistema cria o cabeçalho automaticamente.

## Configuração do Google Apps Script

1. Abra a planilha indicada acima.
2. Vá em Extensões > Apps Script.
3. Apague o código existente.
4. Copie todo o conteúdo do arquivo `google-apps-script.gs`.
5. Cole no Apps Script.
6. Salve.
7. Clique em Implantar > Nova implantação.
8. Tipo: Aplicativo da Web.
9. Executar como: Eu.
10. Quem pode acessar: Qualquer pessoa.
11. Clique em Implantar.
12. Copie a URL final terminada em `/exec`.

## Configuração no Vercel

No Vercel:

Settings > Environment Variables

Crie:

APPS_SCRIPT_URL

E cole como valor a URL `/exec` do Apps Script.

Depois faça um novo deploy.

## Funcionamento

Site no Vercel
→ API `/api/retiradas`
→ Google Apps Script
→ Planilha específica do Google Sheets

O ID da planilha fica fixado no Apps Script, portanto os dados não serão enviados para outra planilha por engano.
