// Seleção de elementos do DOM
const form = document.getElementById("cadastroForm");
const cepInput = document.getElementById("cep");
const btnSalvar = document.getElementById("btnSalvar");
const cepErro = document.getElementById("cepErro");

// Verifica se os elementos existem
if (!form || !cepInput || !btnSalvar || !cepErro) {
  console.error("Um ou mais elementos do DOM não foram encontrados. Verifique os IDs.");
}

// Função para validar campos obrigatórios (ignora CEP)
function validarFormulario() {
  if (!btnSalvar) return;
  
  const camposObrigatorios = ['rua', 'bairro', 'cidade', 'estado'];
  const todosPreenchidos = camposObrigatorios.every(id => {
    const el = document.getElementById(id);
    return el && el.value.trim() !== "";
  });
  
  btnSalvar.disabled = !todosPreenchidos;
}

// Função para buscar endereço via ViaCEP
async function buscarEndereco(cep) {
  if (!cepErro) return;
  cepErro.textContent = "";
  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    if (!response.ok) throw new Error("Erro na requisição");

    const data = await response.json();
    if (data.erro) {
      cepErro.textContent = "CEP não encontrado!";
      document.getElementById("rua").value = "";
      document.getElementById("bairro").value = "";
      document.getElementById("cidade").value = "";
      document.getElementById("estado").value = "";
      validarFormulario();
      return;
    }

    document.getElementById("rua").value = data.logradouro || "";
    document.getElementById("bairro").value = data.bairro || "";
    document.getElementById("cidade").value = data.localidade || "";
    document.getElementById("estado").value = data.uf || "";
    validarFormulario();
  } catch (error) {
    console.error("Erro ao buscar endereço:", error);
    cepErro.textContent = "Erro ao buscar CEP. Tente novamente.";
  }
}

// Evento input para o CEP (sem formatação)
cepInput.addEventListener("input", () => {
  const cep = cepInput.value.replace(/\D/g, "");
  if (cep.length === 8) {
    buscarEndereco(cep);
  }
  validarFormulario();
});

// Evento input geral para validar formulário
form.addEventListener("input", () => {
  validarFormulario();
});

// Evento submit do formulário
form.addEventListener("submit", (e) => {
  e.preventDefault();

  // Aqui você pode salvar os dados antes de limpar se quiser
  const formData = {
    cep: cepInput.value,
    rua: document.getElementById("rua").value,
    bairro: document.getElementById("bairro").value,
    cidade: document.getElementById("cidade").value,
    estado: document.getElementById("estado").value
  };
  localStorage.setItem("formData", JSON.stringify(formData));

  // Limpar todos os campos
  cepInput.value = "";
  document.getElementById("rua").value = "";
  document.getElementById("bairro").value = "";
  document.getElementById("cidade").value = "";
  document.getElementById("estado").value = "";

  // Limpar o localStorage para que nada volte ao recarregar
  localStorage.removeItem("formData");

  cepErro.textContent = "";
  validarFormulario();

  alert("Dados salvos com sucesso!");
});

// Restaurar dados do Local Storage ao carregar a página
window.addEventListener("load", () => {
  const savedData = JSON.parse(localStorage.getItem("formData"));
  if (savedData) {
    cepInput.value = savedData.cep || "";
    document.getElementById("rua").value = savedData.rua || "";
    document.getElementById("bairro").value = savedData.bairro || "";
    document.getElementById("cidade").value = savedData.cidade || "";
    document.getElementById("estado").value = savedData.estado || "";
  }
  validarFormulario();
});
