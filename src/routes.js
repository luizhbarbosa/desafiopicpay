const express = require("express")
const TransferController = require("./controllers/TransferController")

const router = express.Router()

const transferController = new TransferController()

router.post("/transfer", (req, res) =>
  transferController.execute(req, res)
)

module.exports = router