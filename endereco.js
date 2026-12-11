// ==========================================
// RIOBEIRINHOS - CONSULTA DE ENDERECO
// ==========================================

const GEOAPIFY_KEY = "017b2f9e38264f1dacb00bd597fae4f9";

document.addEventListener("DOMContentLoaded", () => {

    const latitude = document.getElementById("latitude");
    const longitude = document.getElementById("longitude");
    const localizacao = document.getElementById("localizacao");

    const status = document.getElementById("status-localizacao");

    const formulario = document.getElementById("form-denuncia");

    const botao = document.getElementById("identificar-endereco");

    const botaoGPS = document.getElementById("obter-localizacao");

    if (!latitude || !longitude || !localizacao ||
        !status || !formulario || !botao) {
        return;
    }

    let versao = 0;

    localizacao.addEventListener("input", () => versao++);

    formulario.addEventListener("reset", () => versao++);

    // Verifica se existem coordenadas validas

    function coordenadasValidas() {

        const lat = Number(latitude.value);
        const lon = Number(longitude.value);

        return latitude.value !== "" &&
               longitude.value !== "" &&
               Number.isFinite(lat) &&
               Number.isFinite(lon) &&
               lat >= -90 && lat <= 90 &&
               lon >= -180 && lon <= 180;
    }

    // Identifica o endereco selecionado

    botao.addEventListener("click", async () => {

        if (botaoGPS && botaoGPS.disabled) {

            status.textContent =
                "Aguarde a conclusão da localização pelo GPS.";

            return;
        }

        if (!coordenadasValidas()) {

            status.textContent =
                "Utilize o GPS ou selecione um ponto no mapa.";

            return;
        }

        if (!GEOAPIFY_KEY.trim() ||
            GEOAPIFY_KEY === "COLE_SUA_CHAVE_AQUI" ||
            GEOAPIFY_KEY === "suachaveaqui") {

            status.textContent =
                "A chave do serviço de endereço não está configurada.";

            return;
        }

        const lat = latitude.value;

        const lon = longitude.value;

        const textoAnterior = localizacao.value;

        const versaoInicial = ++versao;

        botao.disabled = true;

        status.textContent = "Identificando endereço...";

        const controle = new AbortController();

        const limite = setTimeout(() => {

            controle.abort();

        }, 10000);

        // Impede que uma consulta antiga substitua
        // uma localizacao selecionada posteriormente

        function localizacaoPermaneceIgual() {

            return latitude.value === lat &&
                   longitude.value === lon &&
                   localizacao.value === textoAnterior &&
                   versao === versaoInicial;
        }

        try {

            const parametros = new URLSearchParams({

                lat: lat,
                lon: lon,
                lang: "pt",
                format: "json",
                apiKey: GEOAPIFY_KEY

            });

            const resposta = await fetch(

                "https://api.geoapify.com/v1/geocode/reverse?" +
                parametros.toString(),

                {
                    signal: controle.signal
                }

            );

            if (resposta.status === 401 ||
                resposta.status === 403) {

                throw new Error(
                    "Verifique a chave e as origens permitidas no Geoapify."
                );
            }

            if (resposta.status === 429) {

                throw new Error(
                    "Limite de consultas atingido."
                );
            }

            if (!resposta.ok) {

                throw new Error(
                    "Serviço de endereço indisponível."
                );
            }

            const dados = await resposta.json();

            if (!localizacaoPermaneceIgual()) {
                return;
            }

            const resultado = dados.results?.[0];

            if (!resultado || !resultado.formatted) {

                status.textContent =
                    "Endereço não encontrado. O ponto foi mantido no mapa.";

                return;
            }

            // Atualiza somente o endereco visivel.
            // As coordenadas continuam armazenadas internamente.

            localizacao.value = resultado.formatted;

            status.textContent =
                "Endereço aproximado identificado com sucesso.";

        } catch (erro) {

            if (!localizacaoPermaneceIgual()) {
                return;
            }

            if (erro.name === "AbortError") {

                status.textContent =
                    "A consulta demorou muito. Tente novamente.";

            } else {

                status.textContent =
                    "Não foi possível identificar o endereço. " +
                    erro.message;

            }

        } finally {

            clearTimeout(limite);

            botao.disabled = false;

        }

    });

    // Evita registrar enquanto a consulta esta em andamento

    formulario.addEventListener("submit", evento => {

        if (botao.disabled) {

            evento.preventDefault();

            evento.stopImmediatePropagation();

            status.textContent =
                "Aguarde a identificação do endereço.";

        }

    }, true);

});