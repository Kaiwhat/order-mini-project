async function send(userId, message) {
  console.log(`[notification] to user ${userId}: ${message}`);
  return true;
}

module.exports = {
  send,
};
