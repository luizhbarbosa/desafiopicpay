## Documentação das rotas da API


    
  ### ```POST /transfer```
  
  

### Arquivo da rota: `src/routes.js`
### Controlador: `src/controllers/TransferController.js`
### Serviço: `src/services/TransferService.js`

Serve para criar/realizar uma transferência de valor de um pagador ( payer ) para um recebedor ( payee ).

    
      JSON
      {
        "value": 100,
        "payer": "id-do-pagador",
        "payee": "id-do-recebedor"
      }
      
Campos:

- `value:` valor da transferência
- `payer:` id do usuário pagador (no controller ele vira payerId)
- `payee:` id do usuário receptor (no controller ele vira payeeId)


> [!TIP]
> Resposta de sucesso (200 OK) 


      JSON
      {
        "message": "Transfer service funcionando ",
        "value": 100,
        "payerId": "id-do-pagador",
        "payeeId": "id-do-recebedor"
      }
    
> [!CAUTION]
> Resposta de erro (400 Bad Request): Se alguma exceção acontecer no controlador/serviço:

      JSON
      {
        "error": "mensagem do erro"
      }



