
import { useState } from "react";
import styles from "./ProductManager.module.css";

export function ProductManager() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ title: "", price: "" });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function addProduct(e) {
    e.preventDefault();
    setProducts([...products, { ...form, id: Date.now() }]);
    setForm({ title: "", price: "" });
  }

  function removeProduct(id) {
    setProducts(products.filter((p) => p.id !== id));
  }

  function updateProduct(id) {
    const newTitle = prompt("Novo título:");
    const newPrice = prompt("Novo preço:");
    setProducts(
      products.map((p) =>
        p.id === id ? { ...p, title: newTitle, price: newPrice } : p
      )
    );
  }

  return (
    <div className={styles.container}>
      <h2>Gerenciar Produtos</h2>

      <form onSubmit={addProduct} className={styles.form}>
        <input
          type="text"
          name="title"
          placeholder="Título"
          value={form.title}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="price"
          placeholder="Preço"
          value={form.price}
          onChange={handleChange}
          required
        />
        <button type="submit">Adicionar</button>
      </form>

      <ul className={styles.list}>
        {products.map((p) => (
          <li key={p.id}>
            {p.title} - R$ {p.price}
            <button onClick={() => updateProduct(p.id)}>Editar</button>
            <button onClick={() => removeProduct(p.id)}>Remover</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
