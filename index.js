const BASE_URL = "https://fakestoreapi.com";

const [, , method, resource, ...rest] = process.argv;

const printProduct = (product) => {
  const { id, title, price, category, description } = product;
  console.log("─".repeat(50));
  console.log(`🆔 ID:        ${id}`);
  console.log(`📦 Título:    ${title}`);
  console.log(`💰 Precio:    $${price}`);
  console.log(`🏷️  Categoría: ${category}`);
  if (description) {
    console.log(`📝 Descripción: ${description.slice(0, 80)}...`);
  }
  console.log("─".repeat(50));
};

const printError = (msg) => {
  console.error(`\n❌ Error: ${msg}\n`);
  process.exit(1);
};

const getAllProducts = async () => {
  console.log("\n⏳ Obteniendo todos los productos...\n");
  const res = await fetch(`${BASE_URL}/products`);
  const products = await res.json();
  products.forEach(printProduct);
  console.log(`\n✅ Total de productos: ${products.length}\n`);
};

const getProductById = async (id) => {
  console.log(`\n⏳ Buscando producto con ID ${id}...\n`);
  const res = await fetch(`${BASE_URL}/products/${id}`);
  const product = await res.json();
  if (!product?.id) {
    printError(`No se encontró el producto con ID ${id}`);
  }
  printProduct(product);
};

const createProduct = async (args) => {
  if (args.length < 3) {
    printError("Faltan argumentos. Uso: npm run start POST products <title> <price> <category>");
  }
  const [...titleParts] = args;
  const category = titleParts.pop();
  const price = titleParts.pop();
  const title = titleParts.join(" ");

  if (isNaN(price)) {
    printError(`El precio debe ser un número. Recibido: "${price}"`);
  }

  const newProduct = { title, price: Number(price), category, description: "Creado desde TechLab CLI" };

  console.log(`\n⏳ Creando producto "${title}"...\n`);

  const res = await fetch(`${BASE_URL}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newProduct),
  });

  const created = await res.json();
  console.log("✅ Producto creado exitosamente:");
  printProduct({ ...newProduct, ...created });
};

const deleteProduct = async (id) => {
  console.log(`\n⏳ Eliminando producto con ID ${id}...\n`);
  const res = await fetch(`${BASE_URL}/products/${id}`, { method: "DELETE" });
  const deleted = await res.json();
  console.log(`✅ Producto eliminado:`);
  printProduct(deleted);
};

const showUsage = () => {
  console.log(`
📖 Uso del programa TechLab Store CLI
${"─".repeat(50)}
  npm run start GET products
  npm run start GET products/<id>
  npm run start POST products <title> <price> <category>
  npm run start DELETE products/<id>
${"─".repeat(50)}
`);
};

const router = async () => {
  if (!method || !resource) {
    showUsage();
    return;
  }

  const METHOD = method.toUpperCase();
  const [base, id] = resource.split("/");

  if (base !== "products") {
    printError(`Recurso desconocido: "${base}". Solo se soporta "products".`);
  }

  try {
    if (METHOD === "GET" && !id) {
      await getAllProducts();
    } else if (METHOD === "GET" && id) {
      await getProductById(id);
    } else if (METHOD === "POST") {
      await createProduct(rest);
    } else if (METHOD === "DELETE" && id) {
      await deleteProduct(id);
    } else {
      showUsage();
    }
  } catch (err) {
    printError(`Fallo en la petición: ${err.message}`);
  }
};

router();