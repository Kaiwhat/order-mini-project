const products = [
  { id: 101, name: 'Keyboard', price: 300, stock: 10 },
  { id: 102, name: 'Mouse', price: 150, stock: 5 },
];

async function findById(productId) {
  return products.find((product) => product.id === productId) || null;
}

module.exports = {
  findById,
};
