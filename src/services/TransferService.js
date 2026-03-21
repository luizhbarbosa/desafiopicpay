class TransferService {
  async execute({ value, payerId, payeeId }) {
    // aqui vai TODA a lógica depois        
    return {
      message: "Transfer service funcionando ",
      value,
      payerId,
      payeeId
    }
  }
}

module.exports = TransferService