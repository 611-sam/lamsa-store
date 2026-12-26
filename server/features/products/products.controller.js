const ProductsService = require("./products.service")

exports.getAllProducts = async (req, res) => {
  const { products, productsCount, page, limit } = await ProductsService.getAllProducts(req.query)
  res.status(200).json({
    success: true,
    results: products.length,
    productsCount,
    page,
    limit,
    data: products
  })
}

exports.getDeletedProducts = async (req, res) => {
  const products = await ProductsService.getDeletedProducts()
  res.status(200).json({ success: true, results: products.length, data: products })
}

exports.getStates = async (req, res) => {
  const states = await ProductsService.getStates()
  res.status(200).json({ success: true, results: states.length, data: states })
}

exports.getOneProduct = async (req, res) => {
  const product = await ProductsService.getOneProduct(req.params.id)
  res.status(200).json({ success: true, data: product })
}

exports.getOneProductBySlug = async (req, res) => {
  const product = await ProductsService.getOneProductBySlug(req.params.slug)
  res.status(200).json({ success: true, data: product })
}

exports.createProduct = async (req, res) => {
  const product = await ProductsService.createProduct(req.body, req.file)
  res.status(201).json({ success: true, message: "product created", data: product })
}

exports.updateProduct = async (req, res) => {
  const product = await ProductsService.updateProduct(req.params.id, req.body, req.file)
  res.status(200).json({ success: true, message: "product updated", data: product })
}

exports.softDeleteProduct = async (req, res) => {
  const product = await ProductsService.softDeleteProduct(req.params.id)
  res.status(200).json({ success: true, message: "product hidden from the store", data: product })
}

exports.restoreProduct = async (req, res) => {
  const product = await ProductsService.restoreProduct(req.params.id)
  res.status(200).json({ success: true, message: "product restored", data: product })
}

exports.deleteProduct = async (req, res) => {
  await ProductsService.deleteProduct(req.params.id)
  res.status(204).send()
}
