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
