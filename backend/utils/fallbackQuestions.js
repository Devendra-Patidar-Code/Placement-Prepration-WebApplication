/**
 * MediCaps HireReady - Local Mock Interview Question Bank & Heuristic Evaluator
 * Fallback engine ensuring 100% platform uptime even if Gemini API is unreachable,
 * rate limited, or not configured.
 */

const FALLBACK_QUESTION_BANK = {
  'Java': [
    {
      difficulty: 'Easy',
      question: 'Explain the difference between String, StringBuilder, and StringBuffer in Java. When would you use each?',
      keywords: ['immutable', 'mutable', 'thread-safe', 'synchronized', 'performance', 'buffer', 'builder'],
      sampleAnswer: 'In Java, String is immutable—any modification creates a new object in the string pool. StringBuilder and StringBuffer are mutable. StringBuffer is thread-safe because its methods are synchronized, making it safer for multi-threaded environments but slightly slower. StringBuilder is not synchronized, making it faster and ideal for single-threaded string manipulations.'
    },
    {
      difficulty: 'Medium',
      question: 'How does the Java Garbage Collector work, and what is the difference between Minor, Major, and Full GC?',
      keywords: ['heap', 'young generation', 'eden', 'survivor', 'old generation', 'mark', 'sweep', 'stop the world'],
      sampleAnswer: 'Java Garbage Collection automatically reclaims heap memory occupied by unreferenced objects. The heap is divided into Young (Eden + 2 Survivor spaces) and Old (Tenured) generations. Minor GC runs when Eden space is full, moving surviving objects to Survivor spaces and eventually promoting them to the Old generation. Major GC reclaims Old generation. Full GC cleans the entire heap, typically triggering a longer "Stop-The-World" pause.'
    },
    {
      difficulty: 'Hard',
      question: 'What is the Java Memory Model (JMM)? Explain the significance of the "volatile" keyword and happens-before relationship.',
      keywords: ['volatile', 'visibility', 'cache', 'cpu', 'happens-before', 'instruction reordering', 'atomicity', 'synchronized'],
      sampleAnswer: 'The Java Memory Model defines how threads interact through memory and what behaviors are legal in concurrent execution. The "volatile" keyword guarantees visibility of changes to variables across threads by forcing reads and writes directly to main memory rather than thread-local CPU caches, and prohibits instruction reordering around volatile accesses. However, volatile guarantees visibility, not atomicity (e.g., volatile count++ is not thread-safe).'
    }
  ],
  'C++': [
    {
      difficulty: 'Easy',
      question: 'What are virtual functions in C++ and how do they enable runtime polymorphism?',
      keywords: ['virtual', 'runtime polymorphism', 'vtable', 'vptr', 'override', 'base class', 'derived class'],
      sampleAnswer: 'A virtual function is a member function in a base class that can be overridden in a derived class. When called through a base class pointer or reference, C++ uses dynamic dispatch via a virtual method table (vtable) and virtual table pointer (vptr) inside each object to resolve and execute the derived class function at runtime.'
    },
    {
      difficulty: 'Medium',
      question: 'Explain RAII (Resource Acquisition Is Initialization) in C++ and how smart pointers implement it.',
      keywords: ['raii', 'smart pointer', 'unique_ptr', 'shared_ptr', 'destructor', 'memory leak', 'deterministic'],
      sampleAnswer: 'RAII binds the lifecycle of a resource (heap memory, file handle, socket) to the lifetime of an object. The resource is acquired in the constructor and automatically released in the destructor upon exiting scope. Smart pointers like std::unique_ptr (exclusive ownership) and std::shared_ptr (reference counted ownership) embody RAII to eliminate manual delete calls and prevent memory leaks.'
    },
    {
      difficulty: 'Hard',
      question: 'Explain move semantics and rvalue references (&&) introduced in C++11. How does std::move work?',
      keywords: ['rvalue', 'lvalue', 'move constructor', 'std::move', 'shallow copy', 'cast', 'efficiency'],
      sampleAnswer: 'Move semantics avoids expensive deep copies of temporary objects by transferring resource ownership (pointers and buffers) from an rvalue to a new object. An rvalue reference (T&&) binds to temporaries. std::move does not move anything by itself; it is an unconditional static cast to an rvalue reference, allowing the compiler to select the move constructor or move assignment operator.'
    }
  ],
  'Python': [
    {
      difficulty: 'Easy',
      question: 'What is the Global Interpreter Lock (GIL) in Python and how does it affect multi-threaded programs?',
      keywords: ['gil', 'mutex', 'cpython', 'single thread', 'multiprocessing', 'cpu-bound', 'i/o-bound'],
      sampleAnswer: 'The Global Interpreter Lock (GIL) is a mutex in CPython that ensures only one native thread executes Python bytecode at any given moment. This simplifies memory management but limits pure CPU-bound multi-threaded Python programs from achieving true parallelism across multi-core processors. For CPU-intensive tasks, developers use the multiprocessing module or asynchronous I/O.'
    },
    {
      difficulty: 'Medium',
      question: 'Explain the difference between deepcopy and shallow copy in Python with mutable nested objects.',
      keywords: ['shallow copy', 'deepcopy', 'reference', 'nested', 'copy module', 'mutable'],
      sampleAnswer: 'A shallow copy (copy.copy()) constructs a new compound object and inserts references into it to the objects found in the original. If a nested list is modified, both copies reflect the change. A deep copy (copy.deepcopy()) recursively copies all nested objects, creating a completely independent duplicate with unique memory references.'
    },
    {
      difficulty: 'Hard',
      question: 'What are Python generators and decorators? How do they work under the hood using closures and iterators?',
      keywords: ['generator', 'yield', 'decorator', 'closure', 'first class function', '__iter__', '__next__'],
      sampleAnswer: 'A generator function uses the `yield` statement to produce a sequence of values lazily on demand. It implements Python\'s iterator protocol (__iter__ and __next__), maintaining state between pauses without storing the entire sequence in memory. A decorator is a higher-order function that takes a function as argument, wraps it in a closure to extend its behavior without modifying source code, and returns the wrapped function.'
    }
  ],
  'DSA': [
    {
      difficulty: 'Easy',
      question: 'What is the difference between an Array and a Linked List in terms of memory layout and time complexity for insertion and access?',
      keywords: ['contiguous', 'pointer', 'o(1) access', 'o(n) search', 'cache locality', 'fragmentation'],
      sampleAnswer: 'Arrays store elements in contiguous memory locations, allowing O(1) random access via index arithmetic and offering excellent CPU cache locality. However, inserting or deleting at arbitrary positions takes O(N) due to shifting. Linked Lists store nodes scattered across memory connected by pointers; insertion at head or known pointer takes O(1), but random access requires O(N) sequential traversal.'
    },
    {
      difficulty: 'Medium',
      question: 'How does Dijkstra\'s Algorithm find the shortest path in a weighted graph, and why does it fail with negative edge weights?',
      keywords: ['greedy', 'priority queue', 'relaxation', 'negative cycle', 'shortest path', 'visited'],
      sampleAnswer: 'Dijkstra is a greedy algorithm using a min-heap priority queue. It repeatedly extracts the unvisited vertex with the minimum tentative distance and relaxes its outgoing edges. It fails with negative weights because once a vertex is marked visited, Dijkstra assumes its shortest path is permanently finalized; negative edges could later yield a shorter path, violating the greedy invariant. Bellman-Ford must be used instead.'
    },
    {
      difficulty: 'Hard',
      question: 'Explain Dynamic Programming. How do Overlapping Subproblems and Optimal Substructure differ from Divide & Conquer?',
      keywords: ['optimal substructure', 'overlapping subproblems', 'memoization', 'tabulation', 'divide and conquer'],
      sampleAnswer: 'Dynamic Programming solves optimization problems by breaking them down into smaller subproblems. Optimal substructure means the optimal solution of the master problem contains optimal solutions to its subproblems. Overlapping subproblems means the same subproblems are solved repeatedly. Unlike Divide and Conquer (where subproblems are independent, like Merge Sort), DP saves results in a table (memoization or tabulation) to solve each subproblem only once.'
    }
  ],
  'DBMS': [
    {
      difficulty: 'Easy',
      question: 'What are the ACID properties in database transactions? Provide a brief real-world example.',
      keywords: ['atomicity', 'consistency', 'isolation', 'durability', 'transaction', 'rollback', 'commit'],
      sampleAnswer: 'ACID guarantees reliable transactions: Atomicity ensures all operations succeed or all rollback (all-or-nothing, like transferring money between bank accounts). Consistency ensures the database transitions from one valid state to another, adhering to constraints. Isolation ensures concurrent transactions execute without cross-interference. Durability guarantees that committed changes persist even through system crashes.'
    },
    {
      difficulty: 'Medium',
      question: 'What is Database Normalization? Differentiate between 1NF, 2NF, 3NF, and BCNF.',
      keywords: ['redundancy', 'anomaly', 'functional dependency', 'candidate key', 'transitive', 'partial dependency'],
      sampleAnswer: 'Normalization organizes schema to minimize data redundancy and eliminate insert/update/delete anomalies. 1NF mandates atomic values and unique records. 2NF achieves 1NF and removes partial dependencies (non-prime attributes must depend on the full candidate key). 3NF achieves 2NF and removes transitive dependencies. BCNF is a stricter version of 3NF where for every functional dependency X -> Y, X must be a super key.'
    },
    {
      difficulty: 'Hard',
      question: 'Explain B-Trees and B+ Trees indexing. Why do relational databases prefer B+ Trees over Hash Indexes for disk storage?',
      keywords: ['b+ tree', 'b-tree', 'range query', 'disk i/o', 'leaf nodes', 'linked list', 'cache lines'],
      sampleAnswer: 'B+ Trees store all data records in leaf nodes and use internal nodes strictly for routing keys. Leaves are linked sequentially as a doubly linked list. Relational databases prefer B+ Trees over Hash indexes because real-world SQL queries heavily utilize range scans (BETWEEN, <, >, ORDER BY), which B+ Trees handle efficiently via sequential leaf traversal. Hash indexes only support O(1) exact equality lookups.'
    }
  ],
  'Operating System': [
    {
      difficulty: 'Easy',
      question: 'What is the difference between a Process and a Thread? How do they share system resources?',
      keywords: ['address space', 'pcb', 'tcb', 'context switch', 'lightweight', 'stack', 'heap', 'shared memory'],
      sampleAnswer: 'A Process is an executing program with an independent virtual address space, file descriptors, and Process Control Block (PCB). A Thread is a lightweight execution unit within a process. Threads within the same process share the code section, data section, and heap, but maintain their own program counter, CPU registers, and stack memory. Context switching between threads is faster than between processes.'
    },
    {
      difficulty: 'Medium',
      question: 'What is a Deadlock? List the four Coffman conditions necessary for deadlock to occur and how one can be prevented.',
      keywords: ['mutual exclusion', 'hold and wait', 'no preemption', 'circular wait', 'deadlock', 'banker algorithm'],
      sampleAnswer: 'Deadlock is a state where a set of processes are blocked because each holds a resource and waits for another resource held by another process. The 4 Coffman conditions are: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Preventing circular wait can be achieved by imposing a strict global total ordering on all resources and requiring processes to acquire resources only in increasing order.'
    },
    {
      difficulty: 'Hard',
      question: 'How does Virtual Memory work? Explain Paging, Page Faults, TLB (Translation Lookaside Buffer), and Thrashing.',
      keywords: ['virtual memory', 'paging', 'page fault', 'tlb', 'frame', 'swap space', 'thrashing', 'locality'],
      sampleAnswer: 'Virtual Memory provides each process with the illusion of a large contiguous address space while physical RAM is fragmented. Paging divides virtual memory into pages and physical memory into frames. The MMU and TLB cache recent translations. If a requested page is not in physical RAM, a Page Fault exception fires, pausing the process to load the page from disk swap space. Thrashing occurs when a process spends more time swapping pages in/out than executing instructions.'
    }
  ],
  'Computer Networks': [
    {
      difficulty: 'Easy',
      question: 'What is the difference between TCP and UDP? When would you prefer UDP over TCP?',
      keywords: ['connection-oriented', 'connectionless', 'reliable', 'handshake', 'packet loss', 'streaming', 'latency'],
      sampleAnswer: 'TCP is a connection-oriented, reliable protocol that uses a 3-way handshake, sequence numbers, and acknowledgments to guarantee delivery, order, and error-checking. UDP is connectionless and lightweight, transmitting packets without acknowledgments or flow control. UDP is preferred for latency-sensitive applications where occasional packet loss is acceptable, such as live video streaming, DNS lookups, and multiplayer gaming.'
    },
    {
      difficulty: 'Medium',
      question: 'What happens behind the scenes when you type a URL like https://www.google.com in your browser and press Enter?',
      keywords: ['dns', 'ip address', 'tcp handshake', 'tls', 'syn ack', 'http get', 'rendering engine', 'dom'],
      sampleAnswer: '1. The browser checks local cache, then queries DNS servers recursively to resolve the hostname to an IP address. 2. A 3-way TCP handshake (SYN, SYN-ACK, ACK) establishes a connection. 3. A TLS handshake negotiates encryption ciphers and session keys. 4. The browser sends an HTTP GET request. 5. The server responds with status code 200 and HTML payload. 6. The browser parses HTML/CSS into the DOM and CSSOM trees and renders the visual page.'
    },
    {
      difficulty: 'Hard',
      question: 'Explain TCP Congestion Control mechanisms (Slow Start, Congestion Avoidance, Fast Retransmit, and Fast Recovery).',
      keywords: ['cwnd', 'ssthresh', 'slow start', 'congestion avoidance', 'triple duplicate ack', 'timeout', 'aimd'],
      sampleAnswer: 'TCP avoids network saturation using a congestion window (cwnd). It begins in Slow Start, exponentially doubling cwnd every RTT until reaching slow start threshold (ssthresh). It then transitions to Congestion Avoidance, increasing cwnd linearly (Additive Increase). On receiving 3 duplicate ACKs, Fast Retransmit re-sends the lost segment immediately without waiting for a retransmission timer, entering Fast Recovery (Multiplicative Decrease).'
    }
  ],
  'OOP': [
    {
      difficulty: 'Easy',
      question: 'What are the 4 fundamental pillars of Object-Oriented Programming? Give a concise example of each.',
      keywords: ['encapsulation', 'abstraction', 'inheritance', 'polymorphism', 'access specifiers', 'interface'],
      sampleAnswer: '1. Encapsulation: Bundling data and methods operating on that data within a class while restricting direct access using private access specifiers. 2. Abstraction: Hiding internal complexity and exposing only essential interfaces. 3. Inheritance: Reusing attributes and methods from an existing base class in derived classes. 4. Polymorphism: Enabling objects to take on different forms through method overriding or overloading.'
    },
    {
      difficulty: 'Medium',
      question: 'What are the SOLID design principles in software engineering? Explain with one practical example.',
      keywords: ['single responsibility', 'open closed', 'liskov substitution', 'interface segregation', 'dependency inversion'],
      sampleAnswer: 'SOLID principles guide maintainable software design: Single Responsibility Principle (a class should have one reason to change), Open/Closed Principle (open for extension, closed for modification), Liskov Substitution Principle (subtypes must be substitutable for base types), Interface Segregation Principle (prefer small, role-specific interfaces), and Dependency Inversion Principle (depend upon abstractions, not concrete implementations).'
    },
    {
      difficulty: 'Hard',
      question: 'Explain the difference between Composition and Inheritance. Why do modern architects recommend "Favor composition over inheritance"?',
      keywords: ['composition', 'inheritance', 'is-a', 'has-a', 'tight coupling', 'fragile base class', 'flexibility'],
      sampleAnswer: 'Inheritance represents an "is-a" relationship where derived classes inherit state and behavior from a base class, creating tight compile-time coupling and risking the "fragile base class" problem. Composition represents a "has-a" relationship where objects reference other components to delegate behavior. Architects favor composition because components can be swapped dynamically at runtime, reducing coupling and improving testability.'
    }
  ],
  'HR': [
    {
      difficulty: 'Easy',
      question: 'Tell me about yourself, your educational journey at Medi-Caps University, and your passion for software engineering.',
      keywords: ['education', 'projects', 'medicaps', 'learning', 'strengths', 'goals', 'growth'],
      sampleAnswer: 'I am a final-year engineering student at Medi-Caps University with a strong foundation in Computer Science and hands-on experience in full-stack development and data structures. During my college coursework, I developed collaborative web applications and solved competitive programming challenges. I am eager to apply my technical curiosity and work ethic to real-world engineering teams.'
    },
    {
      difficulty: 'Medium',
      question: 'Describe a situation where you had a disagreement with a project team member. How did you resolve it?',
      keywords: ['star', 'communication', 'conflict', 'compromise', 'objective', 'listening', 'outcome'],
      sampleAnswer: 'In our college capstone project, our team debated whether to use SQL or NoSQL. Instead of arguing opinion, I suggested benchmarking our expected query patterns and schema constraints. We analyzed our relational data requirements and unanimously chose MySQL. This data-driven approach avoided conflict, respected everyone\'s input, and kept the project on schedule.'
    },
    {
      difficulty: 'Hard',
      question: 'Where do you see yourself in the next 3 to 5 years, and why should our company hire you over other qualified candidates?',
      keywords: ['long term', 'growth', 'impact', 'mentorship', 'continuous learning', 'alignment', 'company values'],
      sampleAnswer: 'In 3 to 5 years, I see myself growing into an impactful software engineer capable of owning critical features, designing scalable architectures, and mentoring newer developers. You should hire me because I combine solid technical fundamentals with a high appetite for learning and consistent execution under deadlines.'
    }
  ],
  'Mixed technical interview': [
    {
      difficulty: 'Easy',
      question: 'Explain what RESTful APIs are and how HTTP status codes (200, 201, 400, 401, 404, 500) guide client communication.',
      keywords: ['rest', 'stateless', 'crud', 'http methods', 'get', 'post', 'status codes', 'client server'],
      sampleAnswer: 'REST is an architectural style for stateless networked systems utilizing HTTP verbs (GET, POST, PUT, DELETE). HTTP status codes inform clients of outcomes: 200 (OK), 201 (Created), 400 (Bad Client Request), 401 (Unauthorized/No Token), 404 (Resource Not Found), and 500 (Internal Server Error).'
    },
    {
      difficulty: 'Medium',
      question: 'How would you scale a web application handling 10,000 requests per minute? Walk through database, caching, and server layers.',
      keywords: ['load balancer', 'horizontal scaling', 'redis', 'caching', 'read replicas', 'cdn', 'database indexing'],
      sampleAnswer: 'To handle 10k req/min: 1. Deploy a Reverse Proxy/Load Balancer (Nginx/AWS ALB) across multiple stateless server instances. 2. Introduce an in-memory cache like Redis for frequent read operations and sessions. 3. Offload static assets to a CDN. 4. Optimize the database with proper indexing, connection pooling, and read replicas.'
    },
    {
      difficulty: 'Hard',
      question: 'Explain how authentication works using JWT (JSON Web Tokens) vs traditional server-side Sessions. What are the security trade-offs?',
      keywords: ['jwt', 'stateless', 'signature', 'session', 'cookies', 'revocation', 'xss', 'csrf', 'secret key'],
      sampleAnswer: 'Server-side sessions store user state in memory or database, issuing a session ID cookie to the client. This allows instant server-side revocation but requires shared session storage across distributed nodes. JWTs are self-contained signed tokens containing claims; servers verify them statelessly using a secret key without database lookup. However, revoking compromised JWTs before expiration requires token blacklisting in a distributed cache.'
    }
  ]
};

// Aliases for matching topic requests
FALLBACK_QUESTION_BANK['DBMS interview'] = FALLBACK_QUESTION_BANK['DBMS'];
FALLBACK_QUESTION_BANK['Operating System interview'] = FALLBACK_QUESTION_BANK['Operating System'];
FALLBACK_QUESTION_BANK['Computer Networks interview'] = FALLBACK_QUESTION_BANK['Computer Networks'];
FALLBACK_QUESTION_BANK['OOP interview'] = FALLBACK_QUESTION_BANK['OOP'];
FALLBACK_QUESTION_BANK['HR interview'] = FALLBACK_QUESTION_BANK['HR'];
FALLBACK_QUESTION_BANK['Java interview'] = FALLBACK_QUESTION_BANK['Java'];
FALLBACK_QUESTION_BANK['C++ interview'] = FALLBACK_QUESTION_BANK['C++'];
FALLBACK_QUESTION_BANK['Python interview'] = FALLBACK_QUESTION_BANK['Python'];
FALLBACK_QUESTION_BANK['DSA interview'] = FALLBACK_QUESTION_BANK['DSA'];

function getFallbackQuestion(topic = 'Mixed technical interview', difficulty = 'Medium', questionNumber = 1) {
  let list = FALLBACK_QUESTION_BANK[topic] || FALLBACK_QUESTION_BANK['Mixed technical interview'];
  
  // Try matching difficulty
  let matched = list.filter(q => q.difficulty.toLowerCase() === difficulty.toLowerCase());
  if (!matched.length) matched = list;
  
  const selected = matched[(questionNumber - 1) % matched.length] || matched[0];
  return {
    question: selected.question,
    difficulty: selected.difficulty,
    topic: topic,
    sampleAnswer: selected.sampleAnswer,
    keywords: selected.keywords
  };
}

function evaluateAnswerLocally(topic, questionText, studentAnswer, difficulty = 'Medium') {
  const answer = (studentAnswer || '').trim();
  const wordCount = answer.split(/\s+/).filter(Boolean).length;
  
  if (wordCount < 5) {
    return {
      score: 1.5,
      strengths: 'You submitted an answer and attempted the question.',
      weaknesses: 'The answer is too brief or incomplete to demonstrate depth of technical knowledge.',
      improvement_suggestions: 'Elaborate on core concepts, definitions, architecture, and practical trade-offs. Provide code snippets or architectural examples where applicable.',
      sample_answer: 'Review the key pillars and detailed technical definitions for this topic.',
      is_ai_generated: false
    };
  }

  // Find question definition in fallback bank to inspect keywords
  let foundQuestion = null;
  const list = FALLBACK_QUESTION_BANK[topic] || FALLBACK_QUESTION_BANK['Mixed technical interview'];
  for (const q of list) {
    if (questionText.toLowerCase().includes(q.question.substring(0, 20).toLowerCase())) {
      foundQuestion = q;
      break;
    }
  }

  let matchedKeywords = 0;
  let totalKeywords = 5;
  if (foundQuestion && foundQuestion.keywords) {
    totalKeywords = foundQuestion.keywords.length;
    for (const kw of foundQuestion.keywords) {
      if (answer.toLowerCase().includes(kw.toLowerCase())) {
        matchedKeywords++;
      }
    }
  }

  // Calculate score heuristic (0 to 10)
  let baseScore = 4.0;
  if (wordCount > 40) baseScore += 2.0;
  else if (wordCount > 20) baseScore += 1.0;
  
  const keywordRatio = matchedKeywords / Math.max(totalKeywords, 1);
  baseScore += keywordRatio * 3.5;
  
  const finalScore = Math.min(Math.max(parseFloat(baseScore.toFixed(1)), 3.0), 9.5);

  let strengths = 'Good structure and clear articulation of core terminology.';
  if (keywordRatio > 0.5) {
    strengths += ' You accurately referenced critical concepts relevant to this question.';
  } else {
    strengths += ' You addressed the prompt directly and maintained a professional tone.';
  }

  let weaknesses = '';
  if (wordCount < 30) {
    weaknesses = 'Could provide deeper context, runtime complexity analysis, or specific edge-case considerations.';
  } else if (keywordRatio < 0.4) {
    weaknesses = 'Missed some industry-standard terms or internal architectural details.';
  } else {
    weaknesses = 'Can strengthen the response by detailing real-world engineering trade-offs.';
  }

  let suggestions = 'Practice structuring responses using the STAR method for behavioral queries or Principle -> Architecture -> Example for technical queries. Always mention time and space complexity where relevant.';
  
  let sampleAnswer = (foundQuestion && foundQuestion.sampleAnswer) 
    ? foundQuestion.sampleAnswer 
    : 'A complete answer should address definitions, underlying mechanisms, practical advantages, and limitations.';

  return {
    score: finalScore,
    strengths,
    weaknesses,
    improvement_suggestions: suggestions,
    sample_answer: sampleAnswer,
    is_ai_generated: false
  };
}

module.exports = {
  FALLBACK_QUESTION_BANK,
  getFallbackQuestion,
  evaluateAnswerLocally
};
