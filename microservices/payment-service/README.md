# 📦 Payment Service - LMS Microservice

This microservice handles payment processing for the Learning Management System (LMS) using Razorpay. It supports both:

- ✅ Manual Payment Verification via `/api/payments/verify`
- ✅ Webhook-based Automatic Payment Capture via `/api/payments/webhook`

---

## 🔧 Tech Stack

- Java 17
- Spring Boot 3.x
- MySQL
- Razorpay API
- Docker (optional)
- Ngrok (for local webhook testing)

---

## 🧩 Features

| Feature                 | Description                                                                                                                                                              |
|-------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| ✅ Create Order          | Generates Razorpay order from LMS backend                                                                                                                                |
| ✅ Manual Verification   | Verifies payment via signature from Razorpay checkout                                                                                                                    |
| ✅ Webhook Listener      | Automatically updates DB on payment success (server-to-server)                                                                                                           |
| ✅ Automatic Syschronize | while doing payment if mysql server down then later some time  it will be started, i checks if any pending payment detiles , if yes then it will be upadated automticaly |
| ✅ Payment Method Support | Supports UPI, CARD, NETBANKING etc.                                                                                                                                      |
| ✅ Signature Security    | HMAC-SHA256 signature validation for fraud protection                                                                                                                    |

---

## 📁 Endpoints

### 🔸 1. Create Razorpay Order


POST /api/payment/create
Request:
{
  "userId": 101,
  "courseId": 201,
  "amount": 499.00
}
Response:
{
  "id": "order_ABC123...", use this in frontend code
  "amount": 49900,
  "currency": "INR"
  ...
}

### 🔸 2. Verify Payment (Manual via Frontend)

POST /api/payment/verify
Request:
{
  "razorpayOrderId": "order_ABC123...",
  "razorpayPaymentId": "pay_DEF456...",
  "razorpaySignature": "generated_signature_here"// collect from frontend console 
}
Returns: "Payment verified successfully." or "Invalid payment signature."


## 🔸 3. Razorpay Webhook (Auto)
craeting Razorpay webhook controller class:
POST /api/payment/webhook
Razorpay Sends:

Order ID
Payment ID
Method (card/upi)
Signature (X-Razorpay-Signature)

What it does:

Verifies signature

Updates payment status = PAID

Updates DB with payment method, payment id

✅ Razorpay Dashboard Setup
Login to Razorpay Dashboard

Go to Settings → Webhooks → Add Webhook

Enter:

URL: https://<ngrok-or-domain>/api/payment/webhook  

Secret: must match razorpay.secret in your app

Enable event: payment.captured

Save

then do payment using frontend in which you has to use oderid from backend after creteing 

 ### the following step is about how to generate <ngrok-or-domain> 
 
 🛠️ 1. Download ngrok
 
🔗 Download from official site:
👉 https://ngrok.com/download

Login to ngrok (first time only)
Sign up at: https://dashboard.ngrok.com   
paste above url google and sign up to dashboard 
go to yourauthtoken  -> Copy your auth token

Run: in ngrok.exe open -> c:\users\lenovo\desktop\paste below commond
     ngrok config add-authtoken <your_token_here>

🚀 4. Expose Your Spring Boot App Port
If your app is running on port 8080, run:

ngrok http 8080
✅ You will see output like:

Forwarding  https://83c9-115-242-12-120.ngrok.io  -> http://localhost:8080

✅ Use this URL in Razorpay webhook settings:

the complet url is :
https://83c9-115-242-12-120.ngrok.io/api/payment/webhook

🧠 TIP: Keep ngrok running while testing
### If you stop ngrok, the URL changes. You’ll have to update the webhook in Razorpay again.
## it will not update databases;

⚙️ Configuration (application.properties)
razorpay.key=rzp_test_xxxxxx
razorpay.secret=xxxxxxxx

sign in razorpay then it give key and secret inthe download file

### 🔄 Webhook Signature Verification
Webhook controller uses HMAC-SHA256 to verify Razorpay authenticity:

payload = rawRequestBody;
hash = HMAC_SHA256(payload, razorpay.secret);
Only then is the DB updated.



### ⏱️ Payment Auto-Recovery Feature

- ✅ Implemented **automatic payment synchronization** using a scheduled task that verifies 
- pending Razorpay transactions in every 5 seconds and updates the database when the server is back online. 
- This ensures payment recovery in case of service or database downtime.
- This ensures transaction reliability even after downtime.



### 🗃️ Database Table: payments
Column	Type
id	BIGINT
user_id	BIGINT
course_id	BIGINT
amount	DOUBLE
razorpay_order_id	VARCHAR(100)
razorpay_payment_id	VARCHAR(100)
payment_method	VARCHAR(20)
status	VARCHAR(20)
created_at	TIMESTAMP

### 🛡️ Security Notes
All signature checks use Razorpay secret securely

Webhook supports replay protection by verifying headers

Never trust client-only verification — always use webhook for backup

### 📦 Future Improvements
Add refund API support

Retry handling with queue (e.g., Kafka or RabbitMQ)

Rate limiting and monitoring (Grafana, Prometheus)

### 👨‍💻 Author
Developed by Prasad Somnath
Contact: LinkedIn | Email: prasadsomnath323@gmail.com