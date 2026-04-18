async function createOrder(input, deps) {
  const {
    productRepository,
    orderRepository,
    notificationService,
    logger = null,
  } = deps;

  validateInput(input);

  if (logger && typeof logger.info === 'function') {
    logger.info(`Creating order for user ${input.userId}`);
  }

  const product = await productRepository.findById(input.productId);
  if (!product) {
    throw new Error('Product not found');
  }

  if (product.stock < input.qty) {
    throw new Error('Insufficient stock');
  }

  const total = product.price * input.qty;

  const savedOrder = await orderRepository.save({
    userId: input.userId,
    productId: input.productId,
    qty: input.qty,
    total,
  });

  await notificationService.send(
    input.userId,
    `Order created: ${savedOrder.id}`
  );

  return {
    orderId: savedOrder.id,
    total,
  };
}

function validateInput(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('Input is required');
  }

  const { userId, productId, qty } = input;

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error('Invalid userId');
  }

  if (!Number.isInteger(productId) || productId <= 0) {
    throw new Error('Invalid productId');
  }

  if (!Number.isInteger(qty) || qty <= 0) {
    throw new Error('Invalid qty');
  }
}

module.exports = {
  createOrder,
  validateInput,
};
