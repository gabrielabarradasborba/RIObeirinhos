
// ==========================================
// 1. MONITORAMENTO DOS SENSORES
// ==========================================

function formatarNumero(valor) {
    return valor == null
        ? "--"
        : valor.toLocaleString("pt-BR");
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
        dados.ph == null ? "indisponível" :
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

    const botoes = document.querySelectorAll(
        ".indicador-clicavel"
    );

    botoes.forEach(botao => {

        botao.setAttribute("aria-pressed", "false");

        botao.addEventListener("click", () => {

            const sensor = botao.dataset.sensor;
            const info = explicacoes[sensor];

            if (!info) {
                return;
            }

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


// ==========================================
// 2. MAPA INTERATIVO PRINCIPAL
// ==========================================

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

    const mapa = L.map("mapa").setView(
        [-8.055, -34.907],
        13
    );

    L.tileLayer(

        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",

        {
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',

            maxZoom: 19
        }

    ).addTo(mapa);


    // EXIBIR COORDENADAS AO CLICAR

    mapa.on("click", function (evento) {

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


    // PONTOS DE MONITORAMENTO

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


    // OCORRÊNCIAS REGISTRADAS NESTE NAVEGADOR

    try {

        const ocorrencias = JSON.parse(

            localStorage.getItem(
                "riobeirinhos_ocorrencias"
            ) || "[]"

        );

        ocorrencias.forEach(ocorrencia => {

            if (!ocorrencia.coordenadas) {
                return;
            }

            const { latitude, longitude } =
                ocorrencia.coordenadas;

            if (
                !Number.isFinite(latitude) ||
                !Number.isFinite(longitude) ||
                latitude < -90 ||
                latitude > 90 ||
                longitude < -180 ||
                longitude > 180
            ) {
                return;
            }

            const conteudo = document.createElement("div");

            const titulo = document.createElement("strong");

            titulo.textContent = ocorrencia.tipo;

            const descricao = document.createElement("p");

            descricao.textContent = ocorrencia.descricao;

            const aviso = document.createElement("small");

            aviso.textContent =
                "Relato local — ainda não verificado.";

            conteudo.appendChild(titulo);
            conteudo.appendChild(descricao);
            conteudo.appendChild(aviso);

            L.circleMarker(

                [latitude, longitude],

                {
                    radius: 8,
                    color: "#FFFFFF",
                    weight: 2,
                    fillColor: "#287D75",
                    fillOpacity: 0.9
                }

            )

            .addTo(mapa)

            .bindPopup(conteudo);

        });

    } catch (erro) {

        console.error(
            "Não foi possível carregar as ocorrências.",
            erro
        );

    }

}


// ==========================================
// 3. SISTEMA DE ALERTAS
// ==========================================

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

    const prioridades = [
        "baixa",
        "media",
        "alta"
    ];

    prioridades.forEach(prioridade => {

        const quantidade = alertas.filter(

            alerta => alerta.prioridade === prioridade

        ).length;

        document.getElementById(

            "total-" + prioridade

        ).textContent = quantidade;

    });


    // EXIBIR ALERTAS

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


    // FILTROS DE PRIORIDADE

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


// ==========================================
// 4. REGISTRO DE OCORRÊNCIAS
// ==========================================

function iniciarDenuncias() {

    const formulario =
        document.getElementById("form-denuncia");

    if (!formulario) {
        return;
    }

    const campoLocalizacao =
        document.getElementById("localizacao");

    const botaoLocalizacao =
        document.getElementById("obter-localizacao");

    const statusLocalizacao =
        document.getElementById("status-localizacao");

    const latitude =
        document.getElementById("latitude");

    const longitude =
        document.getElementById("longitude");

    const campoFoto =
        document.getElementById("foto");

    const previewFoto =
        document.getElementById("preview-foto");

    const mensagem =
        document.getElementById("mensagem-denuncia");


    let coordenadas = null;
    let fotoBase64 = null;
    let carregandoFoto = false;

    let mapaDenuncia = null;
    let marcador = null;


    // ======================================
    // ATUALIZAR LOCALIZAÇÃO
    // ======================================

    function marcarLocalizacao(
        lat,
        lng,
        texto,
        precisao = null
    ) {

        coordenadas = {

            latitude: lat,
            longitude: lng,
            precisao: precisao

        };

        latitude.value = lat.toFixed(6);

        longitude.value = lng.toFixed(6);

        campoLocalizacao.value =
            latitude.value + ", " + longitude.value;

        statusLocalizacao.textContent = texto;


        // ATUALIZAR MARCADOR

        if (mapaDenuncia) {

            if (marcador) {

                marcador.setLatLng([lat, lng]);

            } else {

                marcador = L.circleMarker(

                    [lat, lng],

                    {
                        radius: 10,
                        color: "#FFFFFF",
                        weight: 3,
                        fillColor: "#287D75",
                        fillOpacity: 1
                    }

                ).addTo(mapaDenuncia);

            }

            marcador.bindPopup(
                "Localização da ocorrência"
            );

            mapaDenuncia.setView(

                [lat, lng],

                Math.max(
                    mapaDenuncia.getZoom(),
                    15
                )

            );

        }

    }


    function removerMarcador() {

        if (marcador) {

            marcador.remove();
            marcador = null;

        }

    }


    // ======================================
    // MAPA PARA SELECIONAR LOCALIZAÇÃO
    // ======================================

    if (typeof L !== "undefined") {

        mapaDenuncia = L.map(
            "mapa-denuncia"
        ).setView(

            [-8.055, -34.907],

            13

        );

        L.tileLayer(

            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",

            {
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',

                maxZoom: 19
            }

        ).addTo(mapaDenuncia);


        // SELECIONAR UM PONTO NO MAPA

        mapaDenuncia.on("click", function (evento) {

            marcarLocalizacao(

                evento.latlng.lat,

                evento.latlng.lng,

                "Localização selecionada no mapa."

            );

        });

    } else {

        document.getElementById("mapa-denuncia")
            .textContent =
            "Mapa indisponível. Informe o endereço ou as coordenadas.";

    }


    // ======================================
    // LOCALIZAÇÃO POR GPS
    // ======================================

    botaoLocalizacao.addEventListener("click", () => {

        if (!navigator.geolocation) {

            statusLocalizacao.textContent =
                "Seu navegador não oferece suporte à localização.";

            return;

        }

        statusLocalizacao.textContent =
            "Buscando sua localização...";

        botaoLocalizacao.disabled = true;

        navigator.geolocation.getCurrentPosition(

            posicao => {

                const lat =
                    posicao.coords.latitude;

                const lng =
                    posicao.coords.longitude;

                const precisao = Math.round(

                    posicao.coords.accuracy

                );

                marcarLocalizacao(

                    lat,

                    lng,

                    "Localização obtida. Precisão estimada: ±"
                    + precisao + " metros.",

                    precisao

                );

                botaoLocalizacao.disabled = false;

            },

            erro => {

                statusLocalizacao.textContent =
                    "Não foi possível obter sua localização. " +
                    "Selecione o ponto no mapa ou informe o endereço.";

                botaoLocalizacao.disabled = false;

            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }

        );

    });


    // ======================================
    // ENDEREÇO DIGITADO MANUALMENTE
    // ======================================

    campoLocalizacao.addEventListener("input", () => {

        coordenadas = null;

        latitude.value = "";
        longitude.value = "";

        statusLocalizacao.textContent =
            "Localização informada manualmente.";

        removerMarcador();

    });


    // ======================================
    // COORDENADAS MANUAIS
    // ======================================

    function atualizarCoordenadasManuais() {

        coordenadas = null;

        if (
            latitude.value === "" ||
            longitude.value === ""
        ) {

            removerMarcador();

            statusLocalizacao.textContent =
                "Informe as duas coordenadas ou utilize o endereço.";

            return;

        }

        const lat = Number(latitude.value);

        const lng = Number(longitude.value);

        if (

            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 ||
            lat > 90 ||
            lng < -180 ||
            lng > 180

        ) {

            removerMarcador();

            statusLocalizacao.textContent =
                "Coordenadas inválidas.";

            return;

        }

        marcarLocalizacao(

            lat,

            lng,

            "Coordenadas informadas manualmente."

        );

    }

    latitude.addEventListener(

        "change",

        atualizarCoordenadasManuais

    );

    longitude.addEventListener(

        "change",

        atualizarCoordenadasManuais

    );


    // ======================================
    // ANEXAR E VISUALIZAR FOTOGRAFIA
    // ======================================

    campoFoto.addEventListener("change", () => {

        const arquivo = campoFoto.files[0];

        fotoBase64 = null;

        previewFoto.hidden = true;

        previewFoto.removeAttribute("src");

        mensagem.textContent = "";

        carregandoFoto = false;


        if (!arquivo) {
            return;
        }


        // FORMATOS PERMITIDOS

        const formatosPermitidos = [

            "image/jpeg",

            "image/png",

            "image/webp"

        ];

        if (!formatosPermitidos.includes(arquivo.type)) {

            mensagem.textContent =
                "Selecione uma imagem JPG, PNG ou WEBP.";

            campoFoto.value = "";

            return;

        }


        // LIMITE DE TAMANHO: 2 MB

        if (arquivo.size > 2 * 1024 * 1024) {

            mensagem.textContent =
                "A fotografia deve ter no máximo 2 MB.";

            campoFoto.value = "";

            return;

        }


        // LEITURA DA IMAGEM

        const leitor = new FileReader();

        carregandoFoto = true;

        leitor.onload = evento => {

            if (campoFoto.files[0] !== arquivo) {
                return;
            }

            fotoBase64 = evento.target.result;

            previewFoto.src = fotoBase64;

            previewFoto.hidden = false;

            carregandoFoto = false;

        };


        leitor.onerror = () => {

            if (campoFoto.files[0] !== arquivo) {
                return;
            }

            carregandoFoto = false;

            campoFoto.value = "";

            mensagem.textContent =
                "Não foi possível carregar a fotografia.";

        };

        leitor.readAsDataURL(arquivo);

    });


    // ======================================
    // REGISTRAR OCORRÊNCIA
    // ======================================

    formulario.addEventListener("submit", evento => {

        evento.preventDefault();


        if (

            carregandoFoto ||

            botaoLocalizacao.disabled

        ) {

            mensagem.textContent =
                "Aguarde o carregamento antes de registrar.";

            return;

        }


        const tipo = document.getElementById(
            "tipo-ocorrencia"
        ).value;

        const descricao = document.getElementById(
            "descricao"
        ).value.trim();

        const localizacao =
            campoLocalizacao.value.trim();


        // VALIDAR CAMPOS OBRIGATÓRIOS

        if (!tipo || !descricao || !localizacao) {

            mensagem.textContent =
                "Preencha todos os campos obrigatórios.";

            return;

        }


        // VALIDAR COORDENADAS

        if (

            (latitude.value === "") !==

            (longitude.value === "")

        ) {

            mensagem.textContent =
                "Preencha as duas coordenadas ou deixe ambas vazias.";

            return;

        }


        if (

            latitude.value !== "" &&

            longitude.value !== ""

        ) {

            const lat = Number(latitude.value);

            const lng = Number(longitude.value);

            if (

                !Number.isFinite(lat) ||
                !Number.isFinite(lng) ||
                lat < -90 ||
                lat > 90 ||
                lng < -180 ||
                lng > 180

            ) {

                mensagem.textContent =
                    "Informe coordenadas válidas.";

                return;

            }

            const precisao = coordenadas &&
                coordenadas.latitude.toFixed(6) === lat.toFixed(6) &&
                coordenadas.longitude.toFixed(6) === lng.toFixed(6)
                ? coordenadas.precisao
                : null;

            coordenadas = {

                latitude: lat,

                longitude: lng,

                precisao: precisao

            };

        } else {

            coordenadas = null;

        }


        // CRIAR REGISTRO

        const ocorrencia = {

            id: Date.now(),

            tipo: tipo,

            descricao: descricao,

            localizacao: localizacao,

            coordenadas: coordenadas,

            foto: fotoBase64,

            data: new Date().toISOString(),

            status: "Aguardando avaliação"

        };


        // SALVAR NO NAVEGADOR

        try {

            const ocorrencias = JSON.parse(

                localStorage.getItem(

                    "riobeirinhos_ocorrencias"

                ) || "[]"

            );

            ocorrencias.push(ocorrencia);

            localStorage.setItem(

                "riobeirinhos_ocorrencias",

                JSON.stringify(ocorrencias)

            );


            // LIMPAR FORMULÁRIO

            formulario.reset();

            coordenadas = null;

            fotoBase64 = null;

            previewFoto.hidden = true;

            previewFoto.removeAttribute("src");

            statusLocalizacao.textContent = "";

            removerMarcador();


            if (mapaDenuncia) {

                mapaDenuncia.setView(

                    [-8.055, -34.907],

                    13

                );

            }


            mensagem.textContent =
                "Ocorrência salva neste navegador com sucesso! " +
                "Obrigado por ajudar a cuidar do Capibaribe.";


        } catch (erro) {

            mensagem.textContent =
                "Não foi possível salvar. " +
                "O armazenamento do navegador pode estar cheio.";

        }

    });

}


// ==========================================
// 5. INICIALIZAÇÃO DO SITE
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    carregarMedicoes
);

document.addEventListener(
    "DOMContentLoaded",
    iniciarMapa
);

document.addEventListener(
    "DOMContentLoaded",
    iniciarAlertas
);

document.addEventListener(
    "DOMContentLoaded",
    iniciarDenuncias
);
// ==========================================
// MONITORAMENTO REAL - RIOBEIRINHOS
// ==========================================

// Desativa o carregamento antigo das medicoes

document.removeEventListener(
    "DOMContentLoaded",
    carregarMedicoes
);

let medicaoAtual = null;
let indicadorSelecionado = null;

// ==========================================
// 1. FORMATACAO
// ==========================================

function formatarMedicao(valor, casas = 2, unidade = "") {

    if (!Number.isFinite(valor)) {
        return "--";
    }

    return valor.toLocaleString("pt-BR", {

        minimumFractionDigits: casas,

        maximumFractionDigits: casas

    }) + unidade;
}

// ==========================================
// 2. ATUALIZAR INDICADORES
// ==========================================

function atualizarMedicoes(dados) {

    if (!dados) return;

    medicaoAtual = dados;

    const valores = {

        temperatura: formatarMedicao(
            dados.temperatura, 2, " °C"
        ),

        ph: formatarMedicao(
            dados.ph, 2
        ),

        turbidez: formatarMedicao(
            dados.turbidez_volts, 3, " V"
        ),

        tds: formatarMedicao(
            dados.tds, 2, " ppm"
        )

    };

    for (const sensor in valores) {

        const elemento =
            document.getElementById(sensor);

        if (elemento) {

            elemento.textContent = valores[sensor];
        }
    }

    atualizarQualidade(dados);

    const fonte =
        document.getElementById("fonte-dados");

    const ultimaMedicao =
        document.getElementById("ultima-medicao");

    if (dados.origem === "Arduino") {

        if (fonte) {

            fonte.textContent =
                "Medição experimental recebida do protótipo RIObeirinhos. " +
                "Os dados ficam armazenados neste navegador.";
        }

        if (ultimaMedicao && dados.data) {

            const data = new Date(dados.data);

            ultimaMedicao.textContent =
                "Medição " + dados.medicao +
                " — " +
                data.toLocaleString("pt-BR");
        }

    } else {

        if (fonte) {

            fonte.textContent =
                "Aguardando dados do protótipo RIObeirinhos.";
        }

        if (ultimaMedicao) {

            ultimaMedicao.textContent =
                "Nenhuma medição recebida.";
        }
    }

    if (indicadorSelecionado) {

        explicarIndicador(indicadorSelecionado);
    }
}

// ==========================================
// 3. CLASSIFICACAO DA QUALIDADE
// ==========================================

function atualizarQualidade(dados) {

    const elemento =
        document.getElementById("qualidade-arduino");

    if (!elemento) return;

    elemento.className = "qualidade";

    const valoresValidos = [

        dados.temperatura,
        dados.ph,
        dados.turbidez_volts,
        dados.tds

    ].every(Number.isFinite);

    if (!valoresValidos) {

        elemento.textContent = dados.origem === "Arduino"
            ? "Dados indisponíveis"
            : "Aguardando medição";

        elemento.classList.add("aguardando");

        return;
    }

    switch (dados.qualidade) {

        case "Boa":

            elemento.textContent = "Boa";

            elemento.classList.add("boa");

            elemento.style.color = "#267346";

            break;

        case "Intermediaria":

            elemento.textContent = "Intermediária";

            elemento.classList.add("intermediaria");

            elemento.style.color = "#a87816";

            break;

        case "Critica":

            elemento.textContent = "Crítica";

            elemento.classList.add("critica");

            elemento.style.color = "#b83b3b";

            break;

        default:

            elemento.textContent = "Não avaliada";

            elemento.classList.add("aguardando");

            elemento.style.color = "";

            break;
    }
}

// ==========================================
// 4. EXPLICACAO DOS INDICADORES
// ==========================================

function explicarIndicador(sensor) {

    indicadorSelecionado = sensor;

    const dados = medicaoAtual || {};

    const explicacoes = {

        temperatura: {

            titulo: "Temperatura da água",

            significado:

                "Temperatura registrada: " +

                formatarMedicao(
                    dados.temperatura, 2, " °C"
                ) +

                ".",

            impacto:

                "A temperatura influencia o metabolismo " +
                "dos organismos aquáticos e a quantidade " +
                "de oxigênio dissolvido na água.",

            orientacao:

                "O resultado deve ser analisado considerando " +
                "as condições ambientais e as características do rio."
        },

        ph: {

            titulo: "pH — Acidez da água",

            significado:

                "pH registrado: " +

                formatarMedicao(dados.ph, 2) +

                ". O pH indica o grau de acidez ou " +
                "alcalinidade da água.",

            impacto:

                "Alterações significativas no pH podem " +
                "prejudicar peixes, plantas e outros " +
                "organismos aquáticos.",

            orientacao:

                "O sensor está em validação experimental. " +
                "O pH não deve ser utilizado isoladamente " +
                "para determinar a qualidade da água."
        },

        turbidez: {

            titulo: "Turbidez relativa",

            significado:

                "Tensão registrada pelo sensor: " +

                formatarMedicao(
                    dados.turbidez_volts, 3, " V"
                ) +

                ". O sensor utiliza luz para identificar " +
                "alterações na transparência da água.",

            impacto:

                "Sedimentos e partículas em suspensão " +
                "podem reduzir a passagem da luz e " +
                "afetar o equilíbrio do ambiente aquático.",

            orientacao:

                "Nesta versão, a turbidez é avaliada " +
                "experimentalmente pela tensão elétrica " +
                "do sensor, sem conversão validada para NTU."
        },

        tds: {

            titulo: "Sólidos totais dissolvidos — TDS",

            significado:

                "Concentração estimada: " +

                formatarMedicao(
                    dados.tds, 2, " ppm"
                ) +

                ". O TDS representa uma estimativa da " +
                "quantidade de substâncias dissolvidas na água.",

            impacto:

                "Variações no TDS podem estar relacionadas " +
                "à presença de minerais, sais e alterações " +
                "na composição da água.",

            orientacao:

                "O TDS não identifica individualmente " +
                "as substâncias presentes nem certifica " +
                "a qualidade da água."
        }

    };

    const info = explicacoes[sensor];

    if (!info) return;

    const elementos = {

        "sensor-titulo": info.titulo,

        "sensor-significado": info.significado,

        "sensor-impacto": info.impacto,

        "sensor-orientacao": info.orientacao

    };

    for (const id in elementos) {

        const elemento = document.getElementById(id);

        if (elemento) {

            elemento.textContent = elementos[id];
        }
    }
}

// ==========================================
// 5. INTERACAO COM OS INDICADORES
// ==========================================

function iniciarIndicadoresReais() {

    const botoes = document.querySelectorAll(
        ".indicador-clicavel"
    );

    botoes.forEach(botao => {

        botao.setAttribute("aria-pressed", "false");

        botao.addEventListener("click", () => {

            botoes.forEach(item => {

                item.classList.remove("selecionado");

                item.setAttribute(
                    "aria-pressed", "false"
                );
            });

            botao.classList.add("selecionado");

            botao.setAttribute("aria-pressed", "true");

            explicarIndicador(
                botao.dataset.sensor
            );
        });
    });
}

// ==========================================
// 6. CARREGAMENTO DAS MEDICOES REAIS
// ==========================================

async function carregarMedicoesReais() {

    const dados = await obterMedicoes();

    atualizarMedicoes(dados);

    iniciarIndicadoresReais();
}

// ==========================================
// 7. SINCRONIZACAO ENTRE ABAS
// ==========================================

window.addEventListener("storage", async evento => {

    if (
        evento.key === "riobeirinhos_ultima_medicao"
        || evento.key === null
    ) {

        const dados = await obterMedicoes();

        atualizarMedicoes(dados);
    }
});

// ==========================================
// 8. INICIALIZACAO
// ==========================================

document.addEventListener(

    "DOMContentLoaded",

    carregarMedicoesReais

);