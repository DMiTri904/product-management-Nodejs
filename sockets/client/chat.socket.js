const Chat = require('../../models/chat.model')
const uploadToClouddinary = require('../../helpers/uploadToCloudinary')

module.exports = async (req, res) => {
  const userId = res.locals.user.id
  const fullName = res.locals.user.fullName
  const roomChatId = req.params.roomChatId

  _io.once('connection', socket => {
    socket.join(roomChatId)
    socket.on('CLIENT_SEND_MESSAGE', async data => {
      let images = []

      for (const imageBuffer of data.images) {
        const link = await uploadToClouddinary(imageBuffer)
        images.push(link)
      }
      // Lưu vào database
      const chat = new Chat({
        user_id: userId,
        room_chat_id: roomChatId,
        content: data.content,
        images
      })
      await chat.save()

      //Trả data về cho Client
      _io.to(roomChatId).emit('SERVER_RETURN_MESSAGE', {
        userId,
        fullName,
        content: data.content,
        images
      })
    })

    socket.on('CLIENT_SEND_TYPING', type => {
      socket.broadcast.to(roomChatId).emit('SERVER_RETURN_TYPING', {
        userId,
        fullName,
        type
      })
    })
  })
}
