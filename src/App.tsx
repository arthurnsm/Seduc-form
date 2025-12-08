import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

// --- TIPAGENS ---
interface ItemState {
  qty: string;
  checked: boolean;
}

interface SectionProps {
  label: string;
  id: string;
  items: string[];
  openSection: string | null;
  toggleSection: (id: string) => void;
  allItems: Record<string, ItemState>;
  handleCheck: (item: string) => void;
  handleQtyChange: (item: string, qty: string) => void;
}

export default function RequisicaoMateriais() {
  // --- ESTADOS ---
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ⚠️ URL PEGA DO SEU LOG DE ERRO (Certifique-se que implantou como 'Qualquer Pessoa')
  const API_URL = "https://script.google.com/macros/s/AKfycbylw65BR13MhdngkfZgC06aZDnayKf2KL70ui5RQ4Axft5NK4hizXsHcSN-BnIg6FaV/exec";

  // --- DADOS DOS ITENS ---
  const secoes = {
    escritorio: [
      "Fitão transparente",
      "Envelope A4",
      "Fita Crepe",
      "Grampeador",
      "Marca texto Amarelo",
      "Marca texto Laranja",
      "Caneta Azul",
      "Caneta Preta",
      "Caneta Corretiva",
      "Borracha de apagar",
      "Pasta L",
    ],
    outros: [
      "Chá",
      "Café",
      "Açucar",
      "Copo café descartável",
      "Copo água descartável",
    ],
    limpeza: ["Papel Higiênico comum", "Papel higienico Rolão"],
  };

  type AllItems = Record<string, ItemState>;

  // Gera o estado inicial dinamicamente
  const generateInitialState = (): AllItems => {
    const obj: AllItems = {};
    Object.values(secoes)
      .flat()
      .forEach((item) => {
        obj[item] = { qty: "", checked: false };
      });
    return obj;
  };

  const [items, setItems] = useState<AllItems>(generateInitialState());
  const [openSection, setOpenSection] = useState<string | null>(null);

  // --- FUNÇÕES AUXILIARES ---
  const toggleSection = (s: string) => {
    setOpenSection(openSection === s ? null : s);
  };

  const handleCheck = (item: string) => {
    setItems((prev) => ({
      ...prev,
      [item]: { ...prev[item], checked: !prev[item].checked },
    }));
  };

  const handleQtyChange = (item: string, qty: string) => {
    setItems((prev) => ({
      ...prev,
      [item]: { ...prev[item], qty },
    }));
  };

  // --- ENVIO DO FORMULÁRIO (CORREÇÃO DE CORS APLICADA) ---
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nomeCompleto.trim()) {
      alert("Por favor, digite seu nome completo.");
      return;
    }

    // Filtra apenas itens marcados
    const selecionados = Object.entries(items).filter(
      ([_, v]) => v.checked === true
    );

    if (selecionados.length === 0) {
      alert("Selecione ao menos um item da lista.");
      return;
    }

    setIsSubmitting(true);

    // Estrutura do objeto que será enviado
    const payload = {
      nome: nomeCompleto,
      itens: selecionados.map(([nomeItem, info]) => ({
        item: nomeItem,
        quantidade: info.qty || "1",
      })),
    };

    console.log("Tentando enviar para:", API_URL);

    // FETCH COM HEADER TEXT/PLAIN
    // Isso evita o erro "No Access-Control-Allow-Origin" na maioria dos navegadores
    fetch(API_URL, {
      method: "POST",
      headers: {
        // O TRUQUE: Enviar como texto simples engana o navegador para não fazer checagem rigorosa
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
    })
      .then((response) => {
        // O Google pode retornar um redirecionamento opaco.
        // Se a promessa resolveu, significa que o dado saiu do navegador.
        console.log("Resposta recebida com sucesso");
        setShowSuccess(true);
        setIsSubmitting(false);

        // Limpa e recarrega após 2.5s
        setTimeout(() => {
          setShowSuccess(false);
          window.location.reload();
        }, 2500);
      })
      .catch((error) => {
        console.error("Erro no envio:", error);
        
        // CORREÇÃO DE ERRO FALSO:
        // As vezes o Google salva o dado mas o navegador acusa erro de CORS no redirecionamento.
        // Se quiser assumir sucesso mesmo com erro, descomente as linhas abaixo:
        /*
        setShowSuccess(true);
        setTimeout(() => window.location.reload(), 2500);
        */
       
        alert("Houve um erro técnico. Verifique se o Script foi implantado como 'Qualquer pessoa'.");
        setIsSubmitting(false);
      });
  };

  // --- RENDERIZAÇÃO ---
  return (
    <div className="flex w-full justify-center items-center flex-col min-h-screen bg-gray-100 font-sans text-gray-800">
      
      {/* MODAL DE SUCESSO */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 transition-all">
          <div className="bg-white p-8 rounded-2xl shadow-2xl text-center transform scale-100 animate-[bounceIn_0.5s_ease-out]">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
              <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Pedido Enviado!</h2>
            <p className="text-gray-500">Seus itens foram solicitados com sucesso.</p>
          </div>
        </div>
      )}

      {/* CONTAINER PRINCIPAL */}
      <div className="w-full max-w-3xl p-4 md:p-6">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          
          {/* CABEÇALHO */}
          <div className="bg-green-600 p-6 text-center">
            <h1 className="text-3xl font-bold text-white">Requisição de Materiais - SECOMSE</h1>
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-8 flex flex-col gap-6">
            
            {/* INPUT NOME */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                Nome Completo
              </label>
              <input
                type="text"
                required
                placeholder="Digite seu nome completo..."
                value={nomeCompleto}
                onChange={(e) => setNomeCompleto(e.target.value)}
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
              />
            </div>

            <div className="h-px bg-gray-100 my-2"></div>

            <h3 className="text-xl font-bold text-gray-800">Categorias</h3>

            {/* SEÇÕES */}
            <div className="flex flex-col gap-3">
              <Section
                label="Escritório"
                id="escritorio"
                items={secoes.escritorio}
                openSection={openSection}
                toggleSection={toggleSection}
                allItems={items}
                handleCheck={handleCheck}
                handleQtyChange={handleQtyChange}
              />

              <Section
                label="Limpeza"
                id="limpeza"
                items={secoes.limpeza}
                openSection={openSection}
                toggleSection={toggleSection}
                allItems={items}
                handleCheck={handleCheck}
                handleQtyChange={handleQtyChange}
              />

              <Section
                label="Copa e Outros"
                id="outros"
                items={secoes.outros}
                openSection={openSection}
                toggleSection={toggleSection}
                allItems={items}
                handleCheck={handleCheck}
                handleQtyChange={handleQtyChange}
              />
            </div>

            {/* BOTÃO DE ENVIO */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`mt-4 w-full p-4 rounded-xl text-lg font-bold text-white shadow-lg transition-all transform active:scale-[0.98] ${
                isSubmitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 hover:shadow-green-200"
              }`}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Enviando...
                </span>
              ) : (
                "Enviar Solicitação"
              )}
            </button>

          </form>
        </div>
        
      </div>
    </div>
  );
}

// -----------------------------
// COMPONENTE DE SEÇÃO (ACCORDION)
// -----------------------------
function Section({
  label,
  id,
  items,
  openSection,
  toggleSection,
  allItems,
  handleCheck,
  handleQtyChange,
}: SectionProps) {
  const isOpen = openSection === id;

  return (
    <div className={`border rounded-xl transition-colors ${isOpen ? 'border-green-200 bg-green-50/30' : 'border-gray-200 bg-white'}`}>
      <button
        type="button"
        onClick={() => toggleSection(id)}
        className="w-full flex justify-between items-center p-4 text-left focus:outline-none"
      >
        <div className="flex items-center gap-3">
            <span className={`font-bold text-lg ${isOpen ? 'text-green-800' : 'text-gray-700'}`}>{label}</span>
        </div>
        <span
          className={`transform transition-transform duration-300 text-gray-400 ${
            isOpen ? "rotate-180 text-green-600" : ""
          }`}
        >
          <ChevronDown />
        </span>
      </button>

      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="p-3 pt-0 flex flex-col gap-2">
          {items.map((item) => {
            const isChecked = allItems[item].checked;
            return (
              <div
                key={item}
                className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                  isChecked
                    ? "bg-white border-green-300 shadow-sm"
                    : "bg-transparent border-transparent hover:bg-gray-50"
                }`}
              >
                <label className="flex items-center gap-3 cursor-pointer flex-1">
                  <div className="relative flex items-center">
                    <input
                      type="checkbox"
                      className="peer appearance-none h-6 w-6 rounded border-2 border-gray-300 checked:bg-green-500 checked:border-green-500 transition-all cursor-pointer"
                      checked={isChecked}
                      onChange={() => handleCheck(item)}
                    />
                    <svg className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <span className={`font-medium select-none ${isChecked ? "text-green-900" : "text-gray-600"}`}>
                    {item}
                  </span>
                </label>

                {/* Input de Quantidade (Só aparece se marcado) */}
                <div
                  className={`flex items-center overflow-hidden transition-all duration-300 ${
                    isChecked ? "w-20 opacity-100" : "w-0 opacity-0"
                  }`}
                >
                  <input
                    type="number"
                    min="1"
                    placeholder="Qtd"
                    value={allItems[item].qty}
                    onChange={(e) => handleQtyChange(item, e.target.value)}
                    className="w-full p-2 text-center text-sm font-bold bg-white border border-gray-300 rounded-md focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}