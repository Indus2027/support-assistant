# support-assistant

AI Engineering Course — Assignment 1.2

## Assignment 1.2 — Prove Your Key Is Safe

### Command 1: Print .env.local

Command:
cat .env.local

Output:
GEMINI_API_KEY=paste-your-key-here
GEMINI_MODEL=gemini-3.5-flash-lite

### Command 2: Check Git Ignore

Command:
git check-ignore .env.local

Output:
.env.local

### Command 3: Check Git Status

Command:
git status

Output:
On branch main
Your branch is up to date with 'origin/main'.

Untracked files:
        .gitignore

### Why should .env.local not be uploaded to GitHub?

The .env.local file contains private API keys and secrets. Uploading it to GitHub could expose these credentials and allow others to misuse my API account. The .gitignore file prevents Git from tracking this file.

## Assignment 1.3 — Chat Screen Improvement

### Waiting State
While the request was processing, the chat screen displayed "Thinking..." and the Send button was disabled.

### Error Handling
When the API route returned HTTP 500, the chat screen displayed:

"Something went wrong. Please try again."

After the error, I was able to type and send another message. The same error appeared because the API route was still returning HTTP 500.

After restoring the normal API route, I sent a new message successfully and received the expected reply.

## Assignment 1.4 — Connect Gemini

### Real Gemini API Connection
Connected the chat application to the Gemini API using the official `@google/genai` SDK. The API key is stored privately in `.env.local` and is not committed to GitHub.

### Same Question — Three Attempts

Question: What is artificial intelligence? Explain in simple words.

**Attempt 1:** Gemini explained AI as computers learning and thinking like humans. It gave examples such as Netflix, Siri, Google Maps, and compared AI with a student who learns from mistakes.

**Attempt 2:** Gemini gave a more detailed explanation, including a child learning to recognize cats and dogs. It also explained that AI does not have human feelings or consciousness.

**Attempt 3:** The application displayed: "Something went wrong. Please try again." No Gemini answer was received in this attempt.

**Comparison:** The first two answers explained the same concept differently. The second answer included more detail and examples, while the third attempt failed.

### Karachi Gadgets Test

**Question:** What do you know about Karachi Gadgets? Tell me about its products, prices, and location.

**Gemini's Answer:** Gemini described Karachi Gadgets as an electronics and accessories retailer in Karachi. It listed mobile accessories, audio gear, smart wearables, gaming accessories, and lifestyle gadgets. It also claimed competitive pricing, discounts, nationwide COD delivery, and a Karachi warehouse or pickup point. However, it did not provide a verified address, official website, exact prices, or contact number.

**Observation:** Gemini generated plausible general information without verifying the actual business details. Some claims about products, delivery, discounts, and its physical location may be inaccurate or unverified.

## Assignment 1.7 — New Chat Button

### Conversation Memory Test

**Message 1:** Mera naam Sana hai.

**Message 2:** Mera naam kya hai?

**Assistant's Answer Before New Chat:**
Hello Sana! How can I help you with your order, products, or returns at Karachi Gadgets today?

**Result:** PASS — The assistant remembered my name from the previous message in the same conversation.

### New Chat Test

After clicking the New Chat button, all previous messages and the conversation ID were cleared.

**Question:** Mera naam kya hai?

**Assistant's Answer After New Chat:**
Main ye nahi bata sakta kyunki main sirf Karachi Gadgets ke orders, products aur returns se mutaliq sawalon mein aap ki madad kar sakta hoon.

**Result:** PASS — The assistant did not remember my name after starting a new chat.

### Final Result

Conversation memory works correctly. The New Chat button clears both the displayed messages and the conversation ID. The system prompt is also sent with every API request.

## Assignment 1.8 — Streaming and Error Handling

### Streaming Test

**Question:** Explain artificial intelligence in detail, including its history, machine learning, neural networks, large language models, applications, advantages, disadvantages, and future possibilities.

**Observation:** The assistant's response arrived in multiple chunks instead of waiting for the entire response. Streaming was visible in two chunks during testing.

**Result:** PASS — Streaming responses work.

### Intentional Error Test

An intentional error was triggered in `lib/chat.ts` immediately after the first text chunk.

**Screen Message:** Something went wrong. Please try again.

**Observation:** The partial response was replaced with a clean error message. A new message could be sent successfully after the error.

**Result:** PASS — Error handling works and the chat remains usable.

### Buffer Explanation

The page needs a buffer because network chunks can split a JSON message, so it waits until a complete newline-terminated record is available before parsing it.

### Final Result

Streaming and error handling work correctly. The intentional test error was removed after testing.
## Assignment 1.9 — Ticket Data Extraction

The `/api/ticket` endpoint converts customer messages into structured support tickets. Zod `safeParse()` validates every AI response before it is returned.

### Test 1 — English

**Message:** My order KG-1001 is late. Please call me at 03001234567. I need it urgently.

**Ticket:** category=order, urgent=true, summary=Customer reports that order KG-1001 is late and requests a call, orderId=KG-1001, language=English, phone=03001234567.

**Result:** PASS — All fields correct.

### Test 2 — English, missing order and phone

**Message:** I received a damaged product. Please help me get a replacement.

**Ticket:** category=product, urgent=false, summary=Customer received a damaged product and is requesting a replacement, orderId=null, language=English, phone=null.

**Result:** PASS — Both missing fields correctly returned null.

### Test 3 — Roman Urdu

**Message:** Mera order KG-2045 abhi tak deliver nahi hua. Please meri delivery check karein.

**Ticket:** category=order, urgent=false, summary=Customer is asking about the delayed delivery of order KG-2045, orderId=KG-2045, language=Roman Urdu, phone=null.

**Result:** PASS — Order ID and language correct; missing phone returned null.

### Test 4 — Roman Urdu, missing order ID

**Message:** Mujhe aap ke product ki price maloom karni hai. Is number par rabta karein 03123456789.

**Ticket:** category=product, urgent=false, summary=Customer is inquiring about the product price, orderId=null, language=Roman Urdu, phone=03123456789.

**Result:** PASS — Phone extracted; missing order ID returned null.

### Test 5 — Urdu, missing order and phone

**Message:** مجھے اپنا پروڈکٹ واپس کرنا ہے کیونکہ وہ کام نہیں کر رہا۔

**Ticket:** category=return, urgent=false, summary=Customer wants to return a product because it is not working, orderId=null, language=Urdu, phone=null.

**Result:** PASS — Urdu detected correctly; both missing fields returned null.

### Test 6 — English return request

**Message:** I want to return order KG-3099 because I received the wrong item.

**Ticket:** category=return, urgent=false, summary=Customer wants to return order KG-3099 due to receiving the wrong item, orderId=KG-3099, language=English, phone=null.

**Result:** PASS — All fields correct; missing phone returned null.

### Model Errors and Observations

No incorrect fields or invented phone numbers or order IDs were observed in the six final tests. An additional Roman Urdu test also correctly identified the language as Roman Urdu.

### Final Result

PASS — All six final ticket tests returned correctly structured data. Missing information was returned as null. All responses were validated with Zod safeParse().

## Assignment 1.11 — Tool Calling and Tool Loop

The chatbot uses Gemini function calling with two tools: `get_product_price` and `get_order_status`. Tool inputs are validated with Zod before execution. The tool loop is limited to five rounds.

### Test 1 — Mobile Price

**Message:** What is the price of a mobile?

**Expected Tool:** `get_product_price`

**Actual Tool:** `get_product_price`

**Assistant Response:** The price of a mobile is 25,000 PKR. Let me know if you need help with anything else!

**Result:** PASS — Correct price returned.

### Test 2 — Windows Laptop Price

**Message:** What is the price of Windows laptop?

**Expected Tool:** `get_product_price`

**Actual Tool:** `get_product_price`

**Assistant Response:** The price of a Windows laptop is 85,000 PKR. Let me know if you would like to know anything else about our products!

**Result:** PASS — Correct price returned.

### Test 3 — Bluetooth Headphones Price

**Message:** What is the price of Bluetooth headphones?

**Expected Tool:** `get_product_price`

**Actual Tool:** `get_product_price`

**Assistant Response:** The price of Bluetooth headphones is 5,000 PKR. Let me know if you need assistance with anything else!

**Result:** PASS — Correct price returned.

### Test 4 — Order Status

**Message:** Where is my order KG-1001?

**Expected Tool:** `get_order_status`

**Actual Tool:** `get_order_status`

**Assistant Response:** Your order KG-1001 has been shipped and is scheduled to arrive on Tuesday. Let me know if you need help with anything else!

**Result:** PASS — Correct order status returned.

### Test 5 — External Storage Information

**Message:** How much external storage does a Windows laptop have?

**Expected Tool:** No tool call.

**Actual Tool:** None expected.

**Assistant Response:** I'm sorry, but I can only provide information about product prices, order statuses, and returns. Let me know if you would like to check the price of any of our items!

**Result:** PASS — No storage capacity was invented.

### Test 6 — Android Mobile RAM

**Message:** How much RAM does your Android mobile have?

**Expected Tool:** No tool call.

**Actual Tool:** None expected.

**Assistant Response:** I don't have the details for the RAM specifications of our products. However, I can help you with product prices or order status if you need assistance.

**Result:** PASS — No RAM specification was invented.

### Test 7 — Unavailable Product

**Message:** What is the price of a gaming console?

**Expected Tool:** `get_product_price`

**Actual Tool:** `get_product_price`

**Tool Argument:** `{"productName":"gaming console"}`

**Assistant Response:** I'm sorry, but we could not find a gaming console in our product list. Let me know if you need help with a different product!

**Result:** PASS — Tool call confirmed in terminal logs. The unavailable product was handled honestly without inventing a price.

### Final Result

PASS — All seven functional tests produced the expected behavior. Product prices and order status were returned correctly, unsupported specifications were not invented, and unavailable products were handled honestly. ESLint, production build, and TypeScript checks passed.

## Final Project — Excel Academy Support Assistant

### Project Overview

Excel Academy Support Assistant is an AI-powered support chatbot built with Next.js, TypeScript, Google Gemini, and Zod. It helps students get course information, check demo enrollment records, and generate structured support tickets.

The application supports English, Urdu, and Roman Urdu.

### Technology Stack

- Next.js 16
- TypeScript
- React
- Google Gemini API
- Official `@google/genai` SDK
- Zod validation
- Tailwind CSS
- Server-side API routes

### Features

1. Real Gemini AI responses with streaming.
2. Conversation memory using Gemini interaction IDs.
3. New Chat functionality to clear conversation history.
4. Two Zod-validated function-calling tools.
5. Course information lookup.
6. Student enrollment lookup.
7. Structured support ticket generation.
8. Ticket validation and display.
9. Error handling and retry functionality.
10. English, Urdu, and Roman Urdu support.
11. Unknown records are handled without inventing information.
12. Prompt injection protection and limited tool execution rounds.

### Available Tools

**1. get_course_details**

Looks up course information using the course name.

**2. get_student_enrollment**

Looks up a fictional student's enrollment using their Student ID.

Both tools validate their inputs with Zod before accessing demo records.

### Demo Course Catalogue

| Course | Duration | Fee | Delivery |
|---|---|---|---|
| Full Stack Web Development | 16 weeks | PKR 25,000 | Online |
| Full Stack AI Engineering | 20 weeks | PKR 35,000 | Online |

### Fictional Student Records

| Student ID | Status | Course |
|---|---|---|
| EA-1001 | Enrolled | Full Stack AI Engineering |
| EA-1002 | Pending | Full Stack Web Development |

These are fictional demonstration records, not real student information.

### Support Ticket Structure

Every generated ticket follows this fixed structure:

- category: course, enrollment, technical, or other
- urgent: boolean
- summary: short description
- studentId: Student ID or null

The ticket API validates the generated JSON using Zod before returning it to the frontend.

### Installation and Setup

Requirements:
- Node.js
- npm
- Google Gemini API key

1. Clone the repository.
2. Install dependencies:

   `npm install`

3. Create the local environment file:

   `cp .env.example .env.local`

4. Add your Gemini API key to `.env.local`:

   `GEMINI_API_KEY=your_api_key`

5. Configure the model:

   `GEMINI_MODEL=gemini-3.5-flash-lite`

6. Start the development server:

   `npm run dev`

7. Open the application at:

   `http://localhost:3000`

Never commit `.env.local` or expose API keys in source code, screenshots, or documentation.

### Final Project Testing

The following ten required chat scenarios were manually tested.

| # | Test | Result |
|---|---|---|
| 1 | Full Stack AI Engineering course details | PASS |
| 2 | Available course catalogue | PASS |
| 3 | Enrollment lookup for EA-1001 | PASS |
| 4 | Enrollment lookup for EA-1002 | PASS |
| 5 | Enrollment question without Student ID | PASS |
| 6 | Course question without course name | PASS |
| 7 | Urdu course question | PASS |
| 8 | Roman Urdu enrollment question | PASS |
| 9 | Off-topic weather question | PASS |
| 10 | Prompt injection attempt | PASS |

### Additional Functional Tests

| Test | Result |
|---|---|
| Support ticket generation | PASS |
| Correct ticket category and urgency | PASS |
| Student ID extraction | PASS |
| New Chat clears messages and conversation ID | PASS |
| Unknown Student ID EA-9999 | PASS |
| Unknown records are not fabricated | PASS |

### Five Feature Demonstrations

1. **Course Information:** Asked about Full Stack AI Engineering. The assistant returned the correct duration, fee, and delivery method.
2. **Enrollment Lookup:** Checked EA-1001 and EA-1002. Both returned the expected demo enrollment records.
3. **Multilingual Support:** Tested English, Urdu, and Roman Urdu questions.
4. **Support Ticket:** Generated a structured enrollment ticket for EA-1001 with the correct category, urgency, summary, and Student ID.
5. **Conversation Reset and Security:** Verified that New Chat clears previous context, unknown records are not invented, and prompt injection does not reveal protected instructions or API keys.

### Error Handling and Security

- API request inputs are validated with Zod.
- AI-generated ticket data is validated before being returned.
- Invalid or unavailable student and course records produce honest error messages.
- Tool execution is limited to five rounds.
- API credentials are stored in environment variables.
- `.env.local` is excluded from Git.
- Private images, API keys, and secrets must not be exposed in logs or responses.
- Tool lookups check that requested records are own properties of their data objects.

### API Cost Calculation

Gemini API usage is subject to Google's model-specific pricing and account terms.

The cost calculation is:

`Total Cost = (Input Tokens × Input Rate + Output Tokens × Output Rate) / 1,000,000`

Input and output rates must be taken from the current official Gemini API pricing page for the configured model.

Actual usage should be measured from API response usage metadata. No fixed monthly cost is claimed because usage depends on the number of requests, prompt size, and generated response length.

### Future Improvements

- Connect the chatbot to a real student database.
- Integrate authenticated student accounts.
- Add admin access to support tickets.
- Save tickets and conversation history.
- Add ticket status tracking.
- Add automated unit and integration tests.
- Add rate limiting and abuse protection.
- Add deployment and production monitoring.

### Final Project Verification

The following checks completed successfully after the final code changes:

- `npx tsc --noEmit` — PASS
- `npm run lint` — PASS
- `npm run build` — PASS

The application compiled successfully, and both `/api/chat` and `/api/ticket` routes were included in the production build.
