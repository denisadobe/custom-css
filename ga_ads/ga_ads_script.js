document.addEventListener("DOMContentLoaded", () => {
  // Wrapper padrão do Magento/Luma para opções do produto
  const fieldset =
    document.querySelector(".product-add-form .product-options-wrapper .fieldset") ||
    document.querySelector(".product-add-form .fieldset");

  if (!fieldset) return;

  const fields = Array.from(fieldset.querySelectorAll(".field"));
  if (!fields.length) return;

  // Labels (em espanhol) que vamos agrupar
  const CAMPAIGN = [
    "Semana de inicio",
    "Duración",
    "Tipo de audiencia",
    "Segmento empresarial",
  ];

  const CREATIVE = [
    "Título del anuncio",
    "Texto descriptivo",
    "URL de destino",
    "Cargar logo",
  ];

  function getLabelText(field) {
    const lbl = field.querySelector("label");
    return (lbl?.innerText || "").trim();
  }

  function buildSection(titleEs) {
    const section = document.createElement("div");
    section.className = "gads-section";

    const h = document.createElement("div");
    h.className = "gads-section__title";
    h.textContent = titleEs;

    const body = document.createElement("div");
    body.className = "gads-section__body";

    section.appendChild(h);
    section.appendChild(body);
    return { section, body };
  }

  const { section: secCampaign, body: bodyCampaign } = buildSection("Configuración de la campaña");
  const { section: secCreative, body: bodyCreative } = buildSection("Creatividad del anuncio");

  // Insere as seções no topo do fieldset
  fieldset.prepend(secCreative);
  fieldset.prepend(secCampaign);

  // Move campos para as seções
  for (const field of fields) {
    const label = getLabelText(field);

    if (CAMPAIGN.includes(label)) bodyCampaign.appendChild(field);
    else if (CREATIVE.includes(label)) bodyCreative.appendChild(field);
    // qualquer outro campo fica onde estava (ou você pode decidir depois)
  }
});





document.addEventListener("DOMContentLoaded", () => {
  // Base por duración (semanas)
  const impressionsByWeeks = { 1: 120000, 2: 240000, 4: 480000 };

  // Multiplicador por tipo de audiencia
  const audienceMultiplier = {
    "Audiencia amplia": 1.0,
    "Segmentación específica": 0.65,
  };

  // Multiplicador por segmento (fake)
  const segmentMultiplier = {
    "Empresas Exportadoras": 0.35,
    "Empresas con Crédito Activo": 0.55,
    "Empresas con Alto Volumen de Pagos": 0.75,
  };

  function findFieldByLabelStartsWith(labelStart) {
    return Array.from(document.querySelectorAll(".field")).find((f) => {
      const t = (f.querySelector("label")?.textContent || "").trim();
      return t.startsWith(labelStart); // aceita "Duración *"
    });
  }

  const durationField = findFieldByLabelStartsWith("Duración");
  if (!durationField) return;

  const durationSelect = durationField.querySelector("select");
  if (!durationSelect) return;

  const audienceSelect =
    findFieldByLabelStartsWith("Tipo de audiencia")?.querySelector("select") || null;

  const segmentSelect =
    findFieldByLabelStartsWith("Segmento empresarial")?.querySelector("select") || null;

  // ✅ cria HTML com span .gads-impr-value (pra não quebrar)
  let info = durationField.querySelector(".gads-impressions");
  if (!info) {
    info = document.createElement("div");
    info.className = "gads-impressions";
    info.innerHTML =
      `<strong>Impresiones estimadas:</strong> ` +
      `<span class="gads-impr-value">—</span>`;
    durationField.appendChild(info);
  } else if (!info.querySelector(".gads-impr-value")) {
    // caso já exista, mas sem o span (corrige)
    info.innerHTML =
      `<strong>Impresiones estimadas:</strong> ` +
      `<span class="gads-impr-value">—</span>`;
  }

  const valueEl = info.querySelector(".gads-impr-value");

  const formatNumber = (n) =>
    n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  function extractWeeks(optionText) {
    const m = (optionText || "").match(/^\s*(\d+)\s*semana/i);
    return m ? parseInt(m[1], 10) : null;
  }

  function getSelectedLabel(select) {
    if (!select) return "";
    return (select.options[select.selectedIndex]?.textContent || "").trim();
  }

  // ✅ remove " +$100.00" etc
  function normalizeLabel(label) {
    return (label || "").split("+")[0].replace(/\s+/g, " ").trim();
  }

  function getAudienceMult() {
    const label = normalizeLabel(getSelectedLabel(audienceSelect));
    return audienceMultiplier[label] ?? 1.0;
  }

  function getSegmentMult() {
    const label = normalizeLabel(getSelectedLabel(segmentSelect));
    return segmentMultiplier[label] ?? 1.0;
  }

  function update() {
    const durLabel = getSelectedLabel(durationSelect);
    const weeks = extractWeeks(durLabel);
    const base = weeks ? impressionsByWeeks[weeks] : null;

    if (!base) {
      valueEl.textContent = "—";
      return;
    }

    const finalValue = Math.round(base * getAudienceMult() * getSegmentMult());
    valueEl.textContent = `~${formatNumber(finalValue)}`;
  }

  durationSelect.addEventListener("change", update);
  if (audienceSelect) audienceSelect.addEventListener("change", update);
  if (segmentSelect) segmentSelect.addEventListener("change", update);

  update();
});


document.addEventListener("DOMContentLoaded", () => {

  function findField(labelStart) {
    return Array.from(document.querySelectorAll(".field")).find(f => {
      const t = (f.querySelector("label")?.textContent || "").trim();
      return t.startsWith(labelStart);
    });
  }

  const audienceField = findField("Tipo de audiencia");
  const segmentField = findField("Segmento empresarial");

  if (!audienceField || !segmentField) return;

  const audienceSelect = audienceField.querySelector("select");
  if (!audienceSelect) return;

  function normalize(label) {
    return (label || "").split("+")[0].trim();
  }

  function toggleSegment() {
    const selected = normalize(
      audienceSelect.options[audienceSelect.selectedIndex]?.textContent
    );

    if (selected === "Segmentación específica") {
      segmentField.style.display = "block";
    } else {
      segmentField.style.display = "none";
    }
  }

  audienceSelect.addEventListener("change", toggleSegment);

  toggleSegment(); // executa na carga
});
