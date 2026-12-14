// =====================================================================
//  CONFIGURAÇÃO DO CONVITE
//  Cole abaixo a URL do Google Apps Script (veja LEIA-ME.md, passo 1).
//  Enquanto estiver vazio, o convite funciona em "modo teste"
//  (as confirmações ficam só no aparelho e não vão para a planilha).
// =====================================================================
window.CONVITE = {
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbzMvAylC2cWloVA2Kk7PINfOOdgaW3vICoXhtq-yOHF6Hu3pN5VvecmwPqb7HHHnlZI4Q/exec",

  nome: "Alberto",
  dataTexto: "Sábado, 19 de dezembro • 15h",
  endereco: "R. J - Vila Quininha, São Luís de Montes Belos - GO, 76100-000",
  // Início e fim do evento (horário de Brasília, -03:00)
  inicio: "2026-12-19T15:00:00-03:00",
  fim: "2026-12-19T19:00:00-03:00",
  // Máximo de pessoas por confirmação
  maxAdultos: 10,
  maxCriancas: 10
};
