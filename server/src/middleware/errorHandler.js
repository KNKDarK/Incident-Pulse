export const notFound = (req, res) => {
  res.status(404).json({ error: `Route not found: ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid incident ID format" });
  }

  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: "Database validation failed", details });
  }

  res.status(err.statusCode || 500).json({
    error: err.message || "Internal server error",
  });
};
