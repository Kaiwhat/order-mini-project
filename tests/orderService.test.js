const { createOrder, validateInput } = require('../src/services/orderService');
const FakeOrderRepository = require('../src/repositories/FakeOrderRepository');

describe('orderService.createOrder', () => {
  test('creates an order successfully and sends a notification', async () => {
    // Stub: return a fixed product
    const productRepository = {
      findById: jest.fn().mockResolvedValue({
        id: 101,
        name: 'Keyboard',
        price: 300,
        stock: 10,
      }),
    };

    // Fake: simplified in-memory repository
    const orderRepository = new FakeOrderRepository();

    // Spy/Mock: verify the function is called and with what arguments
    const notificationService = {
      send: jest.fn().mockResolvedValue(true),
    };

    // Dummy: passed in just to satisfy dependency shape; logic does not depend on it
    const logger = {};

    const result = await createOrder(
      { userId: 1, productId: 101, qty: 2 },
      { productRepository, orderRepository, notificationService, logger }
    );

    expect(result).toEqual({ orderId: 1, total: 600 });
    expect(productRepository.findById).toHaveBeenCalledWith(101);
    expect(notificationService.send).toHaveBeenCalledWith(
      1,
      expect.stringContaining('Order created: 1')
    );

    const allOrders = await orderRepository.findAll();
    expect(allOrders).toHaveLength(1);
    expect(allOrders[0]).toMatchObject({
      userId: 1,
      productId: 101,
      qty: 2,
      total: 600,
    });
  });

  test('throws when the product does not exist', async () => {
    const productRepository = {
      findById: jest.fn().mockResolvedValue(null),
    };

    const orderRepository = {
      save: jest.fn(),
    };

    const notificationService = {
      send: jest.fn(),
    };

    await expect(
      createOrder(
        { userId: 1, productId: 999, qty: 1 },
        { productRepository, orderRepository, notificationService }
      )
    ).rejects.toThrow('Product not found');

    expect(orderRepository.save).not.toHaveBeenCalled();
    expect(notificationService.send).not.toHaveBeenCalled();
  });

  test('throws when stock is insufficient', async () => {
    const productRepository = {
      findById: jest.fn().mockResolvedValue({
        id: 101,
        name: 'Keyboard',
        price: 300,
        stock: 1,
      }),
    };

    const orderRepository = {
      save: jest.fn(),
    };

    const notificationService = {
      send: jest.fn(),
    };

    await expect(
      createOrder(
        { userId: 1, productId: 101, qty: 2 },
        { productRepository, orderRepository, notificationService }
      )
    ).rejects.toThrow('Insufficient stock');

    expect(orderRepository.save).not.toHaveBeenCalled();
    expect(notificationService.send).not.toHaveBeenCalled();
  });

  test('calculates the total price correctly', async () => {
    const productRepository = {
      findById: jest.fn().mockResolvedValue({
        id: 102,
        name: 'Mouse',
        price: 150,
        stock: 20,
      }),
    };

    const orderRepository = {
      save: jest.fn().mockImplementation(async (order) => ({ id: 88, ...order })),
    };

    const notificationService = {
      send: jest.fn().mockResolvedValue(true),
    };

    const result = await createOrder(
      { userId: 2, productId: 102, qty: 3 },
      { productRepository, orderRepository, notificationService }
    );

    expect(orderRepository.save).toHaveBeenCalledWith({
      userId: 2,
      productId: 102,
      qty: 3,
      total: 450,
    });
    expect(result).toEqual({ orderId: 88, total: 450 });
  });

  test('stores orders in the fake repository', async () => {
    const productRepository = {
      findById: jest.fn().mockResolvedValue({
        id: 101,
        name: 'Keyboard',
        price: 300,
        stock: 10,
      }),
    };

    const orderRepository = new FakeOrderRepository();
    const notificationService = {
      send: jest.fn().mockResolvedValue(true),
    };

    await createOrder(
      { userId: 1, productId: 101, qty: 1 },
      { productRepository, orderRepository, notificationService }
    );

    await createOrder(
      { userId: 2, productId: 101, qty: 2 },
      { productRepository, orderRepository, notificationService }
    );

    const allOrders = await orderRepository.findAll();

    expect(allOrders).toHaveLength(2);
    expect(allOrders[0].id).toBe(1);
    expect(allOrders[1].id).toBe(2);
  });
});

describe('orderService.validateInput', () => {
  test('throws on invalid userId', () => {
    expect(() => validateInput({ userId: 0, productId: 1, qty: 1 })).toThrow(
      'Invalid userId'
    );
  });

  test('throws on invalid productId', () => {
    expect(() => validateInput({ userId: 1, productId: 0, qty: 1 })).toThrow(
      'Invalid productId'
    );
  });

  test('throws on invalid qty', () => {
    expect(() => validateInput({ userId: 1, productId: 1, qty: 0 })).toThrow(
      'Invalid qty'
    );
  });
});
