
// ==============================
// MONITORAMENTO DOS SENSORES
// ==============================

function formatarNumero(valor) {
    return valor.toLocaleString("pt-BR");
}

async function carregarMedicoes() {

    const dados = await obterMedicoes();

    const valores = {
        temperatura: formatarNumero(dados.temperatura) + " °C",
        ph: formatarNumero(dados.ph),
        turbidez: formatarNumero(dados.turbidez) + " NTU",
        condutividade: formatarNumero(dados.condutividade) + " µS/cm"
    };

    for (const sensor in valores) {

        const elemento = document.getElementById(sensor);

        if (elemento) {
            elemento.textContent = valores[sensor];
        }

    }

    const classificacaoPH =
        dados.ph < 7 ? "ácido" :
        dados.ph > 7 ? "alcalino" : "neutro";

    const explicacoes = {

        temperatura: {
            titulo: "Temperatura da água",

            significado:
                `A água está a ${valores.temperatura}. ` +
                "Esse valor deve ser comparado com as condições habituais do rio.",

            impacto:
                "Temperaturas elevadas podem reduzir a quantidade de oxigênio dissolvido na água e prejudicar os organismos aquáticos.",

            orientacao:
                "Uma temperatura agradável não significa que a água esteja própria para banho."
        },

        ph: {
            titulo: "pH — Acidez da água",

            significado:
                `O pH registrado é ${valores.ph}, classificado como ${classificacaoPH}. ` +
                "Na escala usual de pH, valores abaixo de 7 são ácidos, 7 é neutro e valores acima de 7 são alcalinos.",

            impacto:
                "Alterações intensas no pH podem prejudicar peixes, plantas e outros organismos aquáticos.",

            orientacao:
                "Um pH próximo de 7 não garante que a água esteja limpa. Ainda pode existir contaminação por esgoto, microrganismos ou produtos químicos."
        },

        turbidez: {
            titulo: "Turbidez — Transparência da água",

            significado:
                `A turbidez registrada é ${valores.turbidez}. ` +
                "Esse indicador mede quanto as partículas em suspensão dificultam a passagem da luz pela água.",

            impacto:
                "A turbidez pode aumentar devido às chuvas, sedimentos, erosão ou despejos de resíduos. Valores elevados podem prejudicar a vida aquática.",

            orientacao:
                "Uma água transparente também pode estar contaminada. Não utilize apenas a aparência da água para decidir se é seguro entrar."
        },

        condutividade: {
            titulo: "Condutividade elétrica",

            significado:
                `A condutividade registrada é ${valores.condutividade}. ` +
                "Esse indicador está relacionado à presença de sais e outras substâncias iônicas dissolvidas na água.",

            impacto:
                "Mudanças na condutividade podem estar relacionadas a despejos, alterações ambientais ou à influência natural das marés.",

            orientacao:
                "A condutividade isoladamente não permite identificar quais substâncias estão presentes nem determinar a segurança da água."
        }

    };

    const botoes = document.querySelectorAll(".indicador-clicavel");

    botoes.forEach(botao => {

        botao.setAttribute("aria-pressed", "false");

        botao.addEventListener("click", () => {

            const sensor = botao.dataset.sensor;
            const info = explicacoes[sensor];

            document.getElementById("sensor-titulo")
                .textContent = info.titulo;

            document.getElementById("sensor-significado")
                .textContent = info.significado;

            document.getElementById("sensor-impacto")
                .textContent = info.impacto;

            document.getElementById("sensor-orientacao")
                .textContent = info.orientacao;

            botoes.forEach(item => {
                item.classList.remove("selecionado");
                item.setAttribute("aria-pressed", "false");
            });

            botao.classList.add("selecionado");
            botao.setAttribute("aria-pressed", "true");

        });

    });

}

document.addEventListener("DOMContentLoaded", carregarMedicoes);


// ==============================
// MAPA INTERATIVO
// ==============================

function iniciarMapa() {

    const elementoMapa = document.getElementById("mapa");

    if (!elementoMapa) {
        return;
    }

    if (typeof L === "undefined") {
        elementoMapa.textContent =
            "Não foi possível carregar o mapa.";
        return;
    }

    // Centralização inicial do mapa

    const mapa = L.map("mapa").setView(
        [-8.055, -34.907], 13
    );

    // Carregamento do OpenStreetMap

    L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxZoom: 19
        }
    ).addTo(mapa);


    // Identificação das coordenadas ao clicar

    mapa.on("click", function(evento) {

        const latitude = evento.latlng.lat.toFixed(6);
        const longitude = evento.latlng.lng.toFixed(6);

        L.popup()
            .setLatLng(evento.latlng)
            .setContent(
                "<strong>Coordenadas do ponto</strong>" +
                "<br>Latitude: " + latitude +
                "<br>Longitude: " + longitude
            )
            .openOn(mapa);

    });


    // Pontos de monitoramento e ocorrências

    const pontos = [];

    pontos.forEach(ponto => {

        L.circleMarker(
            [ponto.latitude, ponto.longitude],
            {
                radius: 10,
                color: "#FFFFFF",
                weight: 3,
                fillColor: ponto.cor,
                fillOpacity: 0.9
            }
        )
        .addTo(mapa)
        .bindPopup(
            `<strong>${ponto.nome}</strong>
            <p>${ponto.descricao}</p>`
        );

    });

}

document.addEventListener(
    "DOMContentLoaded",
    iniciarMapa
);


// ==============================
// SISTEMA DE ALERTAS
// ==============================

function iniciarAlertas() {

    const lista = document.getElementById("lista-alertas");

    if (!lista) {
        return;
    }

    const nomesPrioridades = {
        baixa: "Baixa",
        media: "Média",
        alta: "Alta"
    };

    const prioridades = ["baixa", "media", "alta"];

    prioridades.forEach(prioridade => {

        const quantidade = alertas.filter(
            alerta => alerta.prioridade === prioridade
        ).length;

        document.getElementById(
            "total-" + prioridade
        ).textContent = quantidade;

    });

    function exibirAlertas(filtro) {

        lista.innerHTML = "";

        const filtrados = alertas.filter(alerta => {

            return filtro === "todos" ||
                alerta.prioridade === filtro;

        });

        if (filtrados.length === 0) {

            lista.innerHTML =
                "<p>Nenhum alerta encontrado.</p>";

            return;
        }

        filtrados.forEach(alerta => {

            const artigo = document.createElement("article");

            artigo.className =
                "cartao-alerta " + alerta.prioridade;

            artigo.innerHTML = `
                <span class="prioridade">
                    Prioridade ${nomesPrioridades[alerta.prioridade]}
                </span>

                <h3>${alerta.titulo}</h3>

                <p>${alerta.descricao}</p>

                <p class="origem-alerta">
                    Parâmetro: ${alerta.sensor}
                </p>

                <p class="origem-alerta">
                    ${alerta.origem}
                </p>
            `;

            lista.appendChild(artigo);

        });

    }

    const filtros = document.querySelectorAll(".filtro");

    filtros.forEach(botao => {

        botao.setAttribute(
            "aria-pressed",
            String(botao.classList.contains("ativo"))
        );

        botao.addEventListener("click", () => {

            filtros.forEach(item => {
                item.classList.remove("ativo");
                item.setAttribute("aria-pressed", "false");
            });

            botao.classList.add("ativo");
            botao.setAttribute("aria-pressed", "true");

            exibirAlertas(botao.dataset.prioridade);

        });

    });

    exibirAlertas("todos");

}

document.addEventListener(
    "DOMContentLoaded",
    iniciarAlertas
);
