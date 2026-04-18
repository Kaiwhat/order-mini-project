class FakeOrderRepository {
  constructor() {
    this.orders = [];
    this.nextId = 1;
  }

  async save(order) {
    const savedOrder = {
      id: this.nextId++,
      ...order,
    };

    this.orders.push(savedOrder);
    return savedOrder;
  }

  async findAll() {
    return [...this.orders];
  }
}

module.exports = FakeOrderRepository;
