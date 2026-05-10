Cloud Based IoT covering system using AWS 
 
 
# Project Summary 
 
 The purpose of this  design is to  make  cloud based IOT system that get sensor data and then send to the cloud, stores it and visualizes the data through a web dasboard interface. 
 
 The System uses Rasberry Pi Sense HAT Simulator to generate sensor reading. These readings are forwarded to AWS through NodenRed using MQTT and then stored in DynamoDB and triggers alerts 
using SNS when respective thresholds gets high. Node.JS gets the store data using AWS SDK and show it via REST APIs. Then a web Dashboard displays the real time data, statistics and charts.
 
 The system consists of three layers:

- IoT Layer
- Cloud Processing Layer
- Application Layer
 
 
# Componenets
 
 
 Sense HAT Simulator
 
 This simulator generates reading like temperature, humidity and button press events.

 Reason for use:

- To test Iot System without actual hardware
- Gives Rasberry Pi sensor like readings
- Gives continuous data for testing
 
  Node-RED
  
  I have used node-red to get sensor data from the simulator and converted them into JSON messages format.

 Reason for use:
 
- Easy integration with MQTT
- Simplifies data flow
 
 
  Using Node-RED I have made message format that contains:

- DeviceId
- SensorType
- value
- timestamp
- latitude
- longitude
 
 MQTT Protocol

 MQTT is used to forward sensor data from Node-Red to AWS

 Reason for use:
- Lightweight messaging protocol for Iot devices
- Supports subscribe/publish communication mode

 Topic used in the system:

 sensehat/pi01


 TLS Security

 It is used when forwarding data to AWS Iot Core

 Reason for use:

- Secure communication between devices and cloud
- Prevents security Bypass
- AWS Iot use it for device authentication

 AWS Iot Core

 AWS Iot core is like a gateway that receives messages from devices.

 Reason for use:

- MQTT Broker
- Secure device authentication
- Easy integration with AWS services

 It acts as the messaging hub for the system

 AWS Iot Rules

 It process incoming messages and performs required action

 Reasons for use:

- Processing of IoT messages
- For routing data to AWS services

 In this system Iot Rules are used to store sensor data in DynamoDB and Trigger SNS alerts

 DynamoDB Database

 It is used to store sensor data

 Reasons to use:

- Very Scalable
- Fully managed database

 Partition Key:
 pk = IE#DEVICE#pi01#SENSOR#temperature

 Sort Key:
 ts = timestamp

 SNS Alerts
 
 AWS SNS send email alerts when sensor value increasing from setpoint.

 Temperature > 30 

 Backend API (Node.js)

 It is used to get sensor data from DynamoDB using AWS SDK

 Reason for use:

- Integration between database and frontend
- Used for aggregation logic 
- Frontend development made easy

 API endpoints include:

 Latest sensor value

 /latest/ :sensor

 Sensor statistics

 /stats/ : sensor

 Sensor history

 /history/ : sensor

 Web Dashboard

 It is made by using HTML and Javascript

 Charts are displayed using Chart.js

 Dashboard Features:

- Real Time Sensor Values
- Min, Max and Avg values for last hour
- Charts for temperature, humidity and button events

 
