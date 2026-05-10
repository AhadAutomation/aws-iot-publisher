const express = require("express");
const iot = require("aws-iot-device-sdk");

const AWS_IOT_ENDPOINT = "av55mm7akuu83-ats.iot.eu-west-1.amazonaws.com";
const TOPIC = "sensehat/pi01";

const device = iot.device({
  host: AWS_IOT_ENDPOINT,
  port: 8883,
  clientId: "pi01-publisher-" + Math.floor(Math.random() * 100000),
  keyPath: "./certs/private.key",
  certPath: "./certs/device.crt",
  caPath: "./certs/AmazonRootCA1.pem",
});

device.on("connect", () => {
  console.log("✅ Connected to AWS IoT Core");
});

device.on("error", (err) => {
  console.log("❌ AWS IoT error:", err);
});

const app = express();
app.use(express.json());

app.post("/publish", (req, res) => {
  const payload = req.body;

  // validation 
  if (!payload || !payload.deviceId || !payload.sensorType || payload.value === undefined || !payload.ts) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  device.publish(TOPIC, JSON.stringify(payload), { qos: 0 }, (err) => {
    if (err) {
      console.log("❌ Publish failed:", err);
      return res.status(500).json({ error: "Publish failed" });
    }
    return res.json({ ok: true });
  });
});

app.listen(3001, () => {
  console.log("✅ Local publisher listening on http://localhost:3001");
});