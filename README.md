# Order Mini Project

一個用來學習 **Unit Test** 與 **Test Double** 的小型 Node.js + Jest 專案。

## 這個專案在做什麼？

核心功能是建立訂單：

1. 檢查商品是否存在
2. 檢查庫存是否足夠
3. 計算總價
4. 儲存訂單
5. 發送通知

你會在這個專案中看到：

- `Unit Test`：測試單一功能 `createOrder()`
- `Stub`：控制商品查詢回傳固定資料
- `Fake`：用記憶體陣列假裝資料庫
- `Spy / Mock`：驗證通知服務有沒有被呼叫
- `Dummy`：只是塞進去但程式不依賴的參數

---

## 專案結構

```text
order-mini-project/
├─ src/
│  ├─ services/
│  │  └─ orderService.js
│  ├─ repositories/
│  │  ├─ FakeOrderRepository.js
│  │  └─ productRepository.example.js
│  └─ services_external/
│     └─ notificationService.example.js
├─ tests/
│  └─ orderService.test.js
├─ package.json
└─ README.md
```

---

## 安裝與執行

### 1. 安裝套件

```bash
npm install
```

### 2. 跑測試

```bash
npm test
```

---

## 你應該觀察的重點

### 1. 為什麼 `createOrder()` 要吃 `deps`

```js
createOrder(input, deps)
```

因為這樣才能在測試時自由替換依賴：

- 真實 repository
- fake repository
- mock notification service

這就是可測試設計的核心之一。

---

### 2. Test Double 對照

#### Dummy
只是補齊參數，不參與核心邏輯。

#### Stub
```js
const productRepository = {
  findById: jest.fn().mockResolvedValue({ id: 101, price: 300, stock: 10 })
}
```
固定回傳商品資料。

#### Fake
`FakeOrderRepository` 用陣列存資料，模擬一個簡化版資料庫。

#### Spy / Mock
```js
const notificationService = {
  send: jest.fn().mockResolvedValue(true)
}
```
然後在測試中驗證：

```js
expect(notificationService.send).toHaveBeenCalledWith(...)
```

---

## 建議學習方式

1. 先讀 `src/services/orderService.js`
2. 再讀 `tests/orderService.test.js`
3. 自己修改一個規則，例如：
   - 滿 1000 打 9 折
   - 單次最多買 5 件
   - 通知內容加上商品名稱
4. 再補新的測試

---

## 下一步你可以自己練的題目

- 加入折扣碼 `discountService`
- 加入會員等級價差
- 加入取消訂單 `cancelOrder()`
- 改成 Express API + `supertest`

---

## 重點結論

這個專案不是要教你大型架構，而是讓你真的感受到：

- Unit Test 在測什麼
- 為什麼要隔離外部依賴
- Test Double 到底什麼時候用
- Stub / Fake / Mock / Spy 的差異
