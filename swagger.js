import swaggerJSDoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "My API",
      version: "1.0.0",
      description: "API documentation with JWT protected routes",
    },
    servers: [
      {
        url: "http://localhost:5007",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
     security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./routes/*.js"], // your route files
};

const swaggerSpec = swaggerJSDoc(options);
export default swaggerSpec;
