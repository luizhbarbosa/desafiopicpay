const TransferService = require("../services/TransferService")

class TransferController {
  async execute(req, res) {
    try {
      const { value, payer, payee } = req.body || {}

      const service = new TransferService()

      const result = await service.execute({
        value,
        payerId: payer,
        payeeId: payee
      })

      return res.json(result)
    } catch (error) {
      return res.status(400).json({ error: error.message })
    }
  }
}

module.exports = TransferController