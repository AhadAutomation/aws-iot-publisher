const express = require("express");
const AWS = require("aws-sdk");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

AWS.config.update({ region: "eu-west-1" }); // Ireland

const dynamo = new AWS.DynamoDB.DocumentClient();
const TABLE = "iot_sensehat_v2";

app.get("/health", (req, res) => res.json({ ok: true }));

// Latest value for one sensor
app.get("/latest/:sensor", async (req, res) => {
  const sensor = req.params.sensor;

  const params = {
    TableName: TABLE,
    KeyConditionExpression: "pk = :pk",
    ExpressionAttributeValues: {
      ":pk": `IE#DEVICE#pi01#SENSOR#${sensor}`,
    },
    ScanIndexForward: false, // newest first
    Limit: 1,
  };

  try {
    const result = await dynamo.query(params).promise();
    res.json(result.Items[0] || {});
  } catch (err) {
    console.error("Latest error:", err);
    res.status(500).json({ error: err.message || String(err) });
  }
});

// Last 1 hour raw readings (for chart)
app.get("/history/:sensor", async (req, res) => {
  const sensor = req.params.sensor;
  const now = Math.floor(Date.now() / 1000);
  const oneHourAgo = now - 3600;

  const params = {
    TableName: TABLE,
    KeyConditionExpression: "pk = :pk AND ts BETWEEN :t1 AND :t2",
    ExpressionAttributeValues: {
      ":pk": `IE#DEVICE#pi01#SENSOR#${sensor}`,
      ":t1": oneHourAgo,
      ":t2": now,
    },
    ScanIndexForward: true, // oldest -> newest
  };

  try {
    const result = await dynamo.query(params).promise();
    res.json(result.Items || []);
  } catch (err) {
    console.error("History error:", err);
    res.status(500).json({ error: err.message || String(err) });
  }
});

// Last 1 hour min/max/avg
app.get("/stats/:sensor", async (req, res) => {
  const sensor = req.params.sensor;
  const now = Math.floor(Date.now() / 1000);
  const oneHourAgo = now - 3600;

  const params = {
    TableName: TABLE,
    KeyConditionExpression: "pk = :pk AND ts BETWEEN :t1 AND :t2",
    ExpressionAttributeValues: {
      ":pk": `IE#DEVICE#pi01#SENSOR#${sensor}`,
      ":t1": oneHourAgo,
      ":t2": now,
    },
    ProjectionExpression: "#v, ts",
    ExpressionAttributeNames: { "#v": "value" },
  };

  try {
    const result = await dynamo.query(params).promise();
    const items = result.Items || [];

    const values = items
      .map((x) => Number(x.value))
      .filter((v) => !Number.isNaN(v));

    if (values.length === 0) {
      return res.json({ min: null, max: null, avg: null, count: 0 });
    }

    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;

    res.json({ min, max, avg, count: values.length });
  } catch (err) {
    console.error("Stats error:", err);
    res.status(500).json({ error: err.message || String(err) });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});