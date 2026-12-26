const STORAGE_KEY = "desafiopicpay_history"

const form = document.getElementById("transfer-form")
const valueInput = document.getElementById("value")
const payerInput = document.getElementById("payer")
const payeeInput = document.getElementById("payee")
const submitBtn = document.getElementById("submit-btn")
const fillDemoBtn = document.getElementById("fill-demo-btn")
const clearHistoryBtn = document.getElementById("clear-history-btn")

const feedbackEl = document.getElementById("feedback")
const feedbackBadge = document.getElementById("feedback-badge")
const feedbackTime = document.getElementById("feedback-time")
const feedbackMessage = document.getElementById("feedback-message")
const feedbackJson = document.getElementById("feedback-json")
const historyList = document.getElementById("history-list")

function formatCurrency(amount) {
  const num = Number(amount)
  if (Number.isNaN(num)) return "R$ 0,00"
  return num.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  })
}

function parseCurrencyInput(raw) {
  if (typeof raw !== "string") return NaN
  const cleaned = raw.trim().replace(/[^\d.,]/g, "")
  if (!cleaned) return NaN

  const lastComma = cleaned.lastIndexOf(",")
  const lastDot = cleaned.lastIndexOf(".")

  let normalized = cleaned
  if (lastComma > lastDot) {
    // Formato pt-BR: 1.250,50 -> 1250.50
    normalized = cleaned.replace(/\./g, "").replace(",", ".")
  } else if (lastDot > lastComma && lastComma !== -1) {
    // Formato en-US: 1,250.50 -> 1250.50
    normalized = cleaned.replace(/,/g, "")
  } else if (lastComma !== -1) {
    // Apenas vírgula: 100,50 -> 100.50
    normalized = cleaned.replace(",", ".")
  }

  return Number.parseFloat(normalized)
}

function formatInputValue(num) {
  if (!Number.isFinite(num) || num <= 0) return ""
  return num.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

function getTimeNow() {
  return new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  })
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveHistory(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 20)))
}

function renderHistory() {
  const items = loadHistory()
  historyList.innerHTML = ""

  if (items.length === 0) {
    const empty = document.createElement("li")
    empty.className = "empty-state"
    empty.textContent = "Nenhuma transferência realizada ainda."
    historyList.appendChild(empty)
    return
  }

  for (const item of items) {
    const li = document.createElement("li")
    li.className = "history-item"

    const top = document.createElement("div")
    top.className = "history-top"

    const valueEl = document.createElement("span")
    valueEl.className = "history-value"
    valueEl.textContent = formatCurrency(item.value)

    const statusEl = document.createElement("span")
    statusEl.className = `history-status ${item.ok ? "ok" : "fail"}`
    statusEl.textContent = item.status ? `HTTP ${item.status}` : "ERRO"

    top.append(valueEl, statusEl)

    const route = document.createElement("div")
    route.className = "history-route"
    route.textContent = `${item.payer} → ${item.payee}`

    const meta = document.createElement("div")
    meta.className = "history-meta"
    meta.textContent = `${item.time} • ${item.message}`

    li.append(top, route, meta)
    historyList.appendChild(li)
  }
}

function showFeedback({ ok, status, message, payload, time }) {
  feedbackEl.classList.remove("hidden", "success", "error")
  feedbackEl.classList.add(ok ? "success" : "error")
  feedbackBadge.textContent = status ? `HTTP ${status}` : "ERRO"
  feedbackTime.textContent = time
  feedbackMessage.textContent = message
  feedbackJson.textContent = JSON.stringify(payload, null, 2)
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading
  submitBtn.classList.toggle("loading", isLoading)
  const label = submitBtn.querySelector(".btn-label")
  label.textContent = isLoading ? "Enviando..." : "Realizar transferência"
}

valueInput.addEventListener("input", () => {
  const sanitized = valueInput.value.replace(/[^\d.,]/g, "")
  if (sanitized !== valueInput.value) {
    valueInput.value = sanitized
  }
})

valueInput.addEventListener("blur", () => {
  const parsed = parseCurrencyInput(valueInput.value)
  if (Number.isFinite(parsed) && parsed > 0) {
    valueInput.value = formatInputValue(parsed)
  }
})

fillDemoBtn.addEventListener("click", () => {
  valueInput.value = "100,00"
  payerInput.value = "id-do-pagador"
  payeeInput.value = "id-do-recebedor"
  valueInput.focus()
})

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY)
  renderHistory()
})

form.addEventListener("submit", async (event) => {
  event.preventDefault()

  const value = parseCurrencyInput(valueInput.value)
  const payer = payerInput.value.trim()
  const payee = payeeInput.value.trim()
  const time = getTimeNow()

  if (!Number.isFinite(value) || value <= 0 || !payer || !payee) {
    showFeedback({
      ok: false,
      status: null,
      message: "Preencha um valor maior que zero, o ID do pagador e o ID do recebedor.",
      payload: { error: "Campos obrigatórios inválidos" },
      time
    })
    return
  }

  setLoading(true)

  try {
    const response = await fetch("/transfer", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ value, payer, payee })
    })

    const data = await response.json().catch(() => ({}))
    const ok = response.ok
    const message = ok
      ? (data.message || "Transferência concluída com sucesso.").trim()
      : (data.error || "Não foi possível concluir a transferência.")

    showFeedback({
      ok,
      status: response.status,
      message,
      payload: data,
      time
    })

    const history = loadHistory()
    history.unshift({
      value,
      payer,
      payee,
      ok,
      status: response.status,
      message,
      time
    })
    saveHistory(history)
    renderHistory()
  } catch (error) {
    showFeedback({
      ok: false,
      status: null,
      message: "Falha ao conectar com o servidor. Verifique se a API está rodando.",
      payload: { error: error.message },
      time
    })
  } finally {
    setLoading(false)
  }
})

renderHistory()
