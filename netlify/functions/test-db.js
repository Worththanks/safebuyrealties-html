const connect = require("./connect");

exports.handler = async () => {
  try {
    const db = await connect();
    const collection = db.collection("users");

    const count = await collection.estimatedDocumentCount();

    return {
      statusCode: 200,
      body: JSON.stringify({
        status: "success",
        message: "MongoDB Connected Successfully!",
        users_in_db: count
      })
    };

  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        status: "error",
        message: error.message
      })
    };
  }
};
