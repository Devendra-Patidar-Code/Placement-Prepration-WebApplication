/**
 * MediCaps HireReady - Resilient Database Layer
 * Primary: Real MySQL Pool via mysql2/promise
 * Fallback: Embedded In-Memory Store if MySQL service is not yet started
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'medicaps_hireready',
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

let isDbConnected = false;

// Test MySQL connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    isDbConnected = true;
    console.log(' [DB] Connected to MySQL database: ' + (process.env.DB_NAME || 'medicaps_hireready'));
    connection.release();
    return true;
  } catch (error) {
    isDbConnected = false;
    console.warn('⚠️ [DB] MySQL service not detected on localhost:3306.');
    console.log(' [DB] Active: In-Memory Resilient Store engaged so all frontend features & viva demo run without disruption.');
    console.log(' [DB] Note: Start MySQL service and run `npm run init-db` for persistent MySQL storage.');
    return false;
  }
}

// ================= Fallback In-Memory Datastore =================
const memStore = {
  users: [
    {
      id: 1,
      name: 'MediCaps Placement Admin',
      email: 'admin@medicaps.ac.in',
      mobile: '9876543210',
      enrollment_no: 'ADMIN-2026-001',
      branch: 'Computer Science',
      year: 4,
      semester: 8,
      section: 'A',
      password: '$2a$10$tNjU7oF3nUuc1Fw3CMALkuNC3oPdNjvxlPzoO.10/F0dUNPcGww5.', // Admin@123
      role: 'admin',
      created_at: new Date()
    },
    {
      id: 2,
      name: 'Aayush Sharma',
      email: 'student@medicaps.ac.in',
      mobile: '9826012345',
      enrollment_no: 'EN21CS301001',
      branch: 'Computer Science & Engineering',
      year: 4,
      semester: 7,
      section: 'B',
      password: '$2a$10$Vjz7ZJ5/oL0CNoQZHMjoK.WGAZcds2OhfpIpQklMgVOx3KEQmpoRy', // Student@123
      role: 'student',
      created_at: new Date()
    }
  ],
  user_profiles: [
    {
      user_id: 2,
      bio: 'Final year CSE undergraduate at Medi-Caps University passionate about Full-Stack Web Development, Data Structures, and Cloud Systems.',
      cgpa: 8.65,
      tenth_percent: 92.4,
      twelfth_percent: 88.6,
      github_url: 'https://github.com/aayush-medicaps',
      linkedin_url: 'https://linkedin.com/in/aayush-sharma-medicaps',
      skills: 'C++, Java, JavaScript, Python, React, Node.js, Express, MySQL, Docker, Git',
      preferred_roles: 'Software Engineer, SDE-1, Full Stack Developer'
    }
  ],
  user_streaks: [
    { user_id: 1, current_streak: 1, longest_streak: 1, last_active_date: new Date(), total_active_days: 1, points: 100 },
    { user_id: 2, current_streak: 5, longest_streak: 14, last_active_date: new Date(), total_active_days: 28, points: 450 }
  ],
  dsa_questions: [
    {
      id: 1,
      title: 'Two Sum',
      slug: 'two-sum',
      category: 'Arrays',
      difficulty: 'Easy',
      company_tags: 'Amazon, Google, TCS, Infosys',
      description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.',
      examples: '[{"input":"nums = [2,7,11,15], target = 9","output":"[0,1]","explanation":"nums[0] + nums[1] == 9, we return [0, 1]."},{"input":"nums = [3,2,4], target = 6","output":"[1,2]"}]',
      constraints: '• 2 <= nums.length <= 10^4\n• -10^9 <= nums[i] <= 10^9\n• -10^9 <= target <= 10^9',
      hints: '["Can you use a hash map to store elements you have already seen along with their indices?","For each element x, check if target - x is already in the map."]',
      solution_approach: '### Hash Map Approach (O(N) Time, O(N) Space)\n\n1. Iterate through the array.\n2. Compute diff = target - nums[i].\n3. If diff in hash map, return [map[diff], i].\n4. Otherwise map[nums[i]] = i.',
      code_templates: '{"cpp":"class Solution {\\npublic:\\n    vector<int> twoSum(vector<int>& nums, int target) {\\n        unordered_map<int, int> mp;\\n        for (int i = 0; i < nums.size(); i++) {\\n            int diff = target - nums[i];\\n            if (mp.count(diff)) return {mp[diff], i};\\n            mp[nums[i]] = i;\\n        }\\n        return {};\\n    }\\n};","java":"class Solution {\\n    public int[] twoSum(int[] nums, int target) {\\n        Map<Integer, Integer> map = new HashMap<>();\\n        for (int i = 0; i < nums.length; i++) {\\n            int diff = target - nums[i];\\n            if (map.containsKey(diff)) return new int[]{map.get(diff), i};\\n            map.put(nums[i], i);\\n        }\\n        return new int[]{};\\n    }\\n}","python":"class Solution:\\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\\n        seen = {}\\n        for i, num in enumerate(nums):\\n            diff = target - num\\n            if diff in seen:\\n                return [seen[diff], i]\\n            seen[num] = i\\n        return []"}'
    },
    {
      id: 2,
      title: 'Valid Palindrome',
      slug: 'valid-palindrome',
      category: 'Strings',
      difficulty: 'Easy',
      company_tags: 'Amazon, Microsoft, Cognizant, Wipro',
      description: 'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.\n\nGiven a string s, return true if it is a palindrome, or false otherwise.',
      examples: '[{"input":"s = \\"A man, a plan, a canal: Panama\\"","output":"true"},{"input":"s = \\"race a car\\"","output":"false"}]',
      constraints: '• 1 <= s.length <= 2 * 10^5\n• s consists only of printable ASCII characters.',
      hints: '["Use two pointers starting at start and end.","Skip non-alphanumeric characters."]',
      solution_approach: 'Two-pointer technique in O(N) time and O(1) space.',
      code_templates: '{"cpp":"bool isPalindrome(string s) { /* Two pointer */ return true; }"}'
    },
    {
      id: 3,
      title: 'Reverse Linked List',
      slug: 'reverse-linked-list',
      category: 'Linked Lists',
      difficulty: 'Easy',
      company_tags: 'Amazon, Microsoft, TCS, Capgemini',
      description: 'Given the head of a singly linked list, reverse the list, and return the reversed list in-place.',
      examples: '[{"input":"head = [1,2,3,4,5]","output":"[5,4,3,2,1]"}]',
      constraints: '• Nodes in range [0, 5000]',
      hints: '["Iteratively update next pointers using prev, curr, and nxt."]',
      solution_approach: 'Iterative 3-pointer in-place reversal: O(N) time, O(1) space.',
      code_templates: '{"cpp":"ListNode* reverseList(ListNode* head) { return head; }"}'
    },
    {
      id: 4,
      title: 'Valid Parentheses',
      slug: 'valid-parentheses',
      category: 'Stack',
      difficulty: 'Easy',
      company_tags: 'Google, Amazon, Deloitte, Accenture',
      description: 'Given a string s containing just the characters (, ), {, }, [ and ], determine if the input string is valid.',
      examples: '[{"input":"s = \\"()[]{}\\"","output":"true"},{"input":"s = \\"(]\\"","output":"false"}]',
      constraints: '• 1 <= s.length <= 10^4',
      hints: '["Push opening brackets onto stack. Pop matching closing brackets."]',
      solution_approach: 'Stack simulation: O(N) time and O(N) space.',
      code_templates: '{"cpp":"bool isValid(string s) { return true; }"}'
    },
    {
      id: 5,
      title: 'Implement Queue using Stacks',
      slug: 'implement-queue-using-stacks',
      category: 'Queue',
      difficulty: 'Easy',
      company_tags: 'Amazon, Microsoft, Infosys',
      description: 'Implement a first in first out (FIFO) queue using only two stacks.',
      examples: '[{"input":"push(1), push(2), peek(), pop()","output":"1, 1"}]',
      constraints: '• At most 100 calls',
      hints: '["Use two stacks: inStack and outStack."]',
      solution_approach: 'Amortized O(1) operations using push stack and pop stack.',
      code_templates: '{"cpp":"class MyQueue {};"}'
    },
    {
      id: 6,
      title: 'Binary Search',
      slug: 'binary-search',
      category: 'Binary Search',
      difficulty: 'Easy',
      company_tags: 'TCS, Infosys, Wipro, Cognizant, Google',
      description: 'Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums in O(log n) time.',
      examples: '[{"input":"nums = [-1,0,3,5,9,12], target = 9","output":"4"}]',
      constraints: '• 1 <= nums.length <= 10^4',
      hints: '["Use mid = left + (right - left) / 2"]',
      solution_approach: 'Divide and conquer binary search: O(log N) time, O(1) space.',
      code_templates: '{"cpp":"int search(vector<int>& nums, int target) { return -1; }"}'
    },
    {
      id: 7,
      title: 'Merge Sort Array',
      slug: 'merge-sort-array',
      category: 'Sorting',
      difficulty: 'Medium',
      company_tags: 'Amazon, Microsoft, TCS, Infosys',
      description: 'Given an array of integers nums, sort the array in ascending order using Merge Sort in O(N log N) time.',
      examples: '[{"input":"nums = [5,2,3,1]","output":"[1,2,3,5]"}]',
      constraints: '• 1 <= nums.length <= 5 * 10^4',
      hints: '["Divide array into two halves, sort recursively, then merge."]',
      solution_approach: 'Divide and conquer Merge Sort: O(N log N) time, O(N) space.',
      code_templates: '{"cpp":"void mergeSort(vector<int>& nums) {}"}'
    },
    {
      id: 8,
      title: 'Generate Parentheses',
      slug: 'generate-parentheses',
      category: 'Recursion',
      difficulty: 'Medium',
      company_tags: 'Amazon, Microsoft, Google',
      description: 'Given n pairs of parentheses, write a function to generate all combinations of well-formed parentheses.',
      examples: '[{"input":"n = 3","output":"[\\"((()))\\",\\"(()())\\",\\"(())()\\",\\"()(())\\",\\"()()()\\"]"}]',
      constraints: '• 1 <= n <= 8',
      hints: '["Use backtracking with open and close counts."]',
      solution_approach: 'Backtracking recursion: O(4^N / sqrt(N)) Catalan number bounds.',
      code_templates: '{"cpp":"vector<string> generateParenthesis(int n) { return {}; }"}'
    },
    {
      id: 9,
      title: 'Maximum Depth of Binary Tree',
      slug: 'maximum-depth-of-binary-tree',
      category: 'Trees',
      difficulty: 'Easy',
      company_tags: 'Amazon, Google, TCS, Capgemini',
      description: 'Given the root of a binary tree, return its maximum depth from root down to farthest leaf node.',
      examples: '[{"input":"root = [3,9,20,null,null,15,7]","output":"3"}]',
      constraints: '• Nodes in range [0, 10^4]',
      hints: '["maxDepth = 1 + max(depth(left), depth(right))"]',
      solution_approach: 'Recursive DFS: O(N) time, O(H) call stack space.',
      code_templates: '{"cpp":"int maxDepth(TreeNode* root) { return 0; }"}'
    },
    {
      id: 10,
      title: 'Number of Islands',
      slug: 'number-of-islands',
      category: 'Graphs',
      difficulty: 'Medium',
      company_tags: 'Amazon, Microsoft, Google, Deloitte',
      description: 'Given an m x n 2D binary grid which represents a map of 1s (land) and 0s (water), return the number of islands.',
      examples: '[{"input":"grid = [[\\"1\\",\\"1\\",\\"0\\"],[\\"1\\",\\"1\\",\\"0\\"],[\\"0\\",\\"0\\",\\"1\\"]]","output":"2"}]',
      constraints: '• 1 <= m, n <= 300',
      hints: '["Iterate through matrix. When 1 found, trigger DFS to sink connected land."]',
      solution_approach: 'DFS / BFS graph component traversal: O(M * N) time.',
      code_templates: '{"cpp":"int numIslands(vector<vector<char>>& grid) { return 0; }"}'
    },
    {
      id: 11,
      title: 'Climbing Stairs',
      slug: 'climbing-stairs',
      category: 'Dynamic Programming',
      difficulty: 'Easy',
      company_tags: 'Amazon, Infosys, TCS, Accenture',
      description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can climb 1 or 2 steps. How many distinct ways to climb?',
      examples: '[{"input":"n = 2","output":"2"},{"input":"n = 3","output":"3"}]',
      constraints: '• 1 <= n <= 45',
      hints: '["dp[n] = dp[n-1] + dp[n-2]"]',
      solution_approach: 'Fibonacci DP: O(N) time and O(1) space.',
      code_templates: '{"cpp":"int climbStairs(int n) { return n; }"}'
    },
    {
      id: 12,
      title: 'Longest Consecutive Sequence',
      slug: 'longest-consecutive-sequence',
      category: 'Hashing',
      difficulty: 'Medium',
      company_tags: 'Google, Amazon, Microsoft, Wipro',
      description: 'Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence in O(n) time.',
      examples: '[{"input":"nums = [100,4,200,1,3,2]","output":"4"}]',
      constraints: '• 0 <= nums.length <= 10^5',
      hints: '["Only start sequence count if num - 1 is not in the set."]',
      solution_approach: 'Hash Set lookup in O(N) time.',
      code_templates: '{"cpp":"int longestConsecutive(vector<int>& nums) { return 0; }"}'
    }
  ],
  dsa_submissions: [
    { id: 1, user_id: 2, question_id: 1, status: 'solved', language: 'cpp', notes: 'Solved with unordered_map', created_at: new Date() }
  ],
  bookmarks: [],
  aptitude_questions: [
    {
      id: 1,
      category: 'Quantitative Aptitude',
      subtopic: 'Time and Work',
      difficulty: 'Easy',
      question_text: 'A can do a work in 15 days and B in 20 days. If they work on it together for 4 days, then the fraction of the work that is left is:',
      option_a: '1/4', option_b: '1/10', option_c: '7/15', option_d: '8/15',
      correct_option: 'D',
      explanation: 'A\'s 1 day work = 1/15, B\'s 1 day work = 1/20. Together in 4 days = 4 * (1/15 + 1/20) = 7/15. Remaining = 1 - 7/15 = 8/15.'
    },
    {
      id: 2,
      category: 'Quantitative Aptitude',
      subtopic: 'Percentages',
      difficulty: 'Easy',
      question_text: 'If 20% of a = b, then b% of 20 is the same as:',
      option_a: '4% of a', option_b: '5% of a', option_c: '20% of a', option_d: 'None of these',
      correct_option: 'A',
      explanation: '20% of a = b => b = a/5. Then b% of 20 = (a/5 / 100) * 20 = 4% of a.'
    },
    {
      id: 3,
      category: 'Quantitative Aptitude',
      subtopic: 'Speed, Time and Distance',
      difficulty: 'Medium',
      question_text: 'A train 125 m long passes a man running at 5 km/hr in the same direction in 10 seconds. The speed of the train is:',
      option_a: '45 km/hr', option_b: '50 km/hr', option_c: '54 km/hr', option_d: '55 km/hr',
      correct_option: 'B',
      explanation: 'Relative speed = 125/10 m/s = 12.5 * 18/5 = 45 km/hr. Train speed = 45 + 5 = 50 km/hr.'
    },
    {
      id: 4,
      category: 'Logical Reasoning',
      subtopic: 'Blood Relations',
      difficulty: 'Easy',
      question_text: 'Pointing to a photograph of a boy, Suresh said, "He is the son of the only son of my mother." How is Suresh related to that boy?',
      option_a: 'Brother', option_b: 'Uncle', option_c: 'Father', option_d: 'Cousin',
      correct_option: 'C',
      explanation: 'Only son of Suresh\'s mother is Suresh himself. The boy is his son, so Suresh is the father.'
    },
    {
      id: 5,
      category: 'Logical Reasoning',
      subtopic: 'Syllogisms',
      difficulty: 'Medium',
      question_text: 'Statements: Some actors are singers. All singers are dancers.\nConclusions:\nI. Some actors are dancers.\nII. No singer is actor.',
      option_a: 'Only conclusion I follows', option_b: 'Only conclusion II follows', option_c: 'Either I or II', option_d: 'Neither follows',
      correct_option: 'A',
      explanation: 'Some actors are singers and all singers are dancers => Some actors are dancers. Conclusion I follows.'
    },
    {
      id: 6,
      category: 'Verbal Ability',
      subtopic: 'Synonyms',
      difficulty: 'Easy',
      question_text: 'What is the synonym of the word "CANDID"?',
      option_a: 'Secretive', option_b: 'Frank', option_c: 'Arrogant', option_d: 'Deceitful',
      correct_option: 'B',
      explanation: 'Candid means truthful, straightforward, and frank.'
    },
    {
      id: 7,
      category: 'Verbal Ability',
      subtopic: 'Antonyms',
      difficulty: 'Easy',
      question_text: 'Choose the word most opposite in meaning to "AFFLUENT":',
      option_a: 'Wealthy', option_b: 'Impoverished', option_c: 'Prosperous', option_d: 'Generous',
      correct_option: 'B',
      explanation: 'Affluent means wealthy. The opposite is Impoverished.'
    }
  ],
  aptitude_attempts: [
    {
      id: 1,
      user_id: 2,
      category: 'Quantitative Aptitude',
      difficulty: 'Medium',
      total_questions: 10,
      correct_answers: 8,
      incorrect_answers: 2,
      unanswered: 0,
      score_percentage: 80.0,
      time_taken_seconds: 520,
      created_at: new Date()
    }
  ],
  aptitude_answers: [],
  interview_sessions: [
    {
      id: 1,
      user_id: 2,
      topic: 'Java',
      difficulty: 'Medium',
      total_questions: 5,
      average_score: 8.2,
      status: 'completed',
      created_at: new Date()
    }
  ],
  interview_questions: [
    {
      id: 1,
      session_id: 1,
      question_number: 1,
      question_text: 'Explain the difference between String, StringBuilder, and StringBuffer in Java.',
      difficulty: 'Medium',
      student_answer: 'String is immutable, StringBuffer is thread-safe and synchronized, StringBuilder is fast and non-synchronized.',
      score: 8.5,
      strengths: 'Correct differentiation of mutability and thread-safety.',
      weaknesses: 'Could elaborate on String constant pool.',
      improvement_suggestions: 'Mention memory layout and performance differences.',
      sample_answer: 'In Java, String is immutable...',
      is_ai_generated: 1
    }
  ],
  companies: [
    {
      id: 1,
      name: 'Tata Consultancy Services (TCS)',
      slug: 'tcs',
      logo: 'tcs.png',
      tagline: 'Building on belief',
      overview: 'Tata Consultancy Services is a global leader in IT services, consulting, and business solutions. Regular recruiter at Medi-Caps University for Ninja and Digital roles.',
      tier: 'Tier 1 IT Services',
      package_range: '3.6 - 9.0 LPA',
      eligibility_criteria: '• B.Tech in CS/IT/ECE with 60%+ throughout\n• Max 1 active backlog\n• Education gap max 24 months',
      selection_process: '[{"round":1,"name":"TCS NQT Test","duration":"120 mins","desc":"Cognitive + Advanced Coding"},{"round":2,"name":"Technical Interview","duration":"30 mins","desc":"Core CS, OOP, DBMS, Project"},{"round":3,"name":"Managerial & HR Round","duration":"20 mins","desc":"Scenario & relocation readiness"}]',
      aptitude_syllabus: 'Numerical Ability, Reasoning, Verbal',
      technical_focus: 'Core Java, C++, DSA, DBMS Normalization, SQL Joins',
      interview_tips: 'Write clean code without shortcuts; know your minor and major projects deeply.',
      verified_info: 1
    },
    {
      id: 2,
      name: 'Infosys',
      slug: 'infosys',
      logo: 'infosys.png',
      tagline: 'Navigate your next',
      overview: 'Infosys provides consulting, technology, and outsourcing services. Recruits for Systems Engineer (SE), DSE, and Specialist Programmer (SP).',
      tier: 'Tier 1 IT Services',
      package_range: '3.6 - 9.5 LPA',
      eligibility_criteria: '• 60% or 6.5 CGPA with no standing backlogs\n• All engineering branches eligible',
      selection_process: '[{"round":1,"name":"Online Assessment","duration":"100 mins","desc":"Reasoning, Pseudocode, Verbal"},{"round":2,"name":"HackWithInfy / DSE Coding","duration":"180 mins","desc":"3 Complex DSA Questions"},{"round":3,"name":"Technical + HR Interview","duration":"30 mins","desc":"Coding walkthrough"}]',
      aptitude_syllabus: 'Pseudocode comprehension, Cryptarithmetic, Critical reasoning',
      technical_focus: 'OOP pillars, Collections framework, Relational database schemas',
      interview_tips: 'Pay close attention to loop bounds and edge cases in pseudocode tests.',
      verified_info: 1
    },
    {
      id: 3,
      name: 'Amazon',
      slug: 'amazon',
      logo: 'amazon.png',
      tagline: 'Work Hard. Have Fun. Make History.',
      overview: 'Global technology giant focusing on cloud computing (AWS), e-commerce, and AI. Recruits SDE-1 with rigorous algorithmic assessments.',
      tier: 'Product / FAANG',
      package_range: '16.0 - 44.0 LPA',
      eligibility_criteria: '• B.Tech in CS/IT/ECE with 7.0+ CGPA\n• Deep mastery of DSA and System Architecture',
      selection_process: '[{"round":1,"name":"Online Assessment","duration":"120 mins","desc":"2 LeetCode Medium/Hard + Leadership Assessment"},{"round":2,"name":"Technical Interview 1","duration":"60 mins","desc":"Trees, Graphs, DP"},{"round":3,"name":"Technical Interview 2","duration":"60 mins","desc":"Low Level Design & OOP"},{"round":4,"name":"Bar Raiser Interview","duration":"60 mins","desc":"Amazon 16 Leadership Principles"}]',
      aptitude_syllabus: 'Amazon 16 Leadership Principles & Work Style Simulation',
      technical_focus: 'Graphs, BFS/DFS, Dijkstra, Dynamic Programming, Tries, Heaps',
      interview_tips: 'Prepare STAR stories for all 16 Leadership Principles; write production-ready code with edge case checks.',
      verified_info: 1
    },
    {
      id: 4,
      name: 'Accenture',
      slug: 'accenture',
      logo: 'accenture.png',
      tagline: 'Let there be change',
      overview: 'Leading professional services company recruiting Associate Software Engineers (ASE) and Full Stack Engineers (FSE).',
      tier: 'Global Tech Consulting',
      package_range: '4.5 - 6.5 LPA',
      eligibility_criteria: '• 6.5 CGPA or 65% aggregate\n• Open to all branches',
      selection_process: '[{"round":1,"name":"Cognitive & Technical Test","duration":"90 mins","desc":"Critical Thinking, Tech Fundamentals"},{"round":2,"name":"Coding Assessment","duration":"45 mins","desc":"2 Coding Problems"},{"round":3,"name":"Communication Assessment","duration":"20 mins","desc":"AI Speech & Fluency Test"},{"round":4,"name":"Interview","duration":"25 mins","desc":"Technical + Behavioral"}]',
      aptitude_syllabus: 'Abstract reasoning, spatial reasoning, cloud fundamentals',
      technical_focus: 'Arrays, Strings, Recursion, Time & Space Complexity',
      interview_tips: 'Clear the cognitive test swiftly; take communication test in a quiet room.',
      verified_info: 1
    },
    {
      id: 5,
      name: 'Deloitte',
      slug: 'deloitte',
      logo: 'deloitte.png',
      tagline: 'Make an impact that matters',
      overview: 'Big 4 management and tech consulting powerhouse recruiting Associate Analysts for Technology Consulting.',
      tier: 'Big 4 Consulting',
      package_range: '6.0 - 9.0 LPA',
      eligibility_criteria: '• Minimum 60% or 6.5 CGPA with no pending backlogs\n• Strong communication skills',
      selection_process: '[{"round":1,"name":"Deloitte Online Test","duration":"90 mins","desc":"Quantitative, Logical, Verbal"},{"round":2,"name":"Coding Test","duration":"45 mins","desc":"2 Programming Problems"},{"round":3,"name":"Case Study & Tech Interview","duration":"35 mins","desc":"Database Schema Design"},{"round":4,"name":"Partner Round","duration":"20 mins","desc":"Culture fit & communication"}]',
      aptitude_syllabus: 'Advanced Quantitative Aptitude, Geometry, Data Sufficiency',
      technical_focus: 'Database schema design, SQL Queries, Cloud basics, REST APIs',
      interview_tips: 'Structure answers with clear business and architectural trade-offs.',
      verified_info: 1
    }
  ],
  company_questions: [
    { id: 1, company_id: 1, type: 'coding', question_text: 'Find majority element in an array appearing more than N/2 times.', difficulty: 'Medium', answer_or_approach: 'Moore Voting Algorithm in O(N) time and O(1) space.', frequency: 'Very High' },
    { id: 2, company_id: 1, type: 'technical', question_text: 'Explain ACID properties in relational database transactions.', difficulty: 'Easy', answer_or_approach: 'Atomicity, Consistency, Isolation, Durability with banking example.', frequency: 'Frequent' },
    { id: 3, company_id: 1, type: 'hr', question_text: 'Why do you want to join TCS?', difficulty: 'Easy', answer_or_approach: 'Highlight stability, ethics, and Tata group heritage.', frequency: 'Mandatory' },
    { id: 4, company_id: 3, type: 'coding', question_text: 'Design and implement an LRU Cache with O(1) get and put.', difficulty: 'Hard', answer_or_approach: 'Doubly Linked List + Hash Map.', frequency: 'Top Frequency' }
  ],
  resumes: [
    {
      id: 1,
      user_id: 2,
      title: 'Placement Resume',
      resume_data: JSON.stringify({
        personal_info: {
          full_name: 'Aayush Sharma',
          email: 'student@medicaps.ac.in',
          phone: '+91 9826012345',
          location: 'Indore, MP',
          linkedin: 'https://linkedin.com/in/aayush-sharma-medicaps',
          github: 'https://github.com/aayush-medicaps',
          summary: 'Final year CSE undergraduate at Medi-Caps University with strong problem-solving skills and experience in Full-Stack Web Development.'
        },
        education: [
          { degree: 'B.Tech in Computer Science & Engineering', institution: 'Medi-Caps University, Indore', start_year: '2022', end_year: '2026', cgpa: '8.65 CGPA' }
        ],
        skills: ['C++', 'Java', 'Python', 'JavaScript', 'Node.js', 'Express', 'MySQL', 'Data Structures', 'REST APIs', 'Git'],
        projects: [
          { title: 'MediCaps HireReady', technologies: 'Node.js, Express, MySQL, Vanilla JS, Chart.js, Gemini AI', duration: '2026', description: 'Centralized placement prep web app with CBT aptitude engine, DSA tracker, and AI interview simulations.' }
        ],
        experience: [
          { role: 'Software Engineering Intern', company: 'TechSolutions Lab', duration: '3 Months', location: 'Remote', description: 'Engineered REST APIs and optimized relational database queries.' }
        ],
        certifications: [],
        achievements: ['Top 5% in Inter-College Hackathon']
      }),
      ats_score: 82,
      feedback: JSON.stringify({
        ats_score: 82,
        strengths: ['Clear technical stack', 'Quantifiable project achievements'],
        weaknesses: ['Add cloud deployment metrics'],
        actionable_tips: ['Use strong action verbs like Architected, Spearheaded']
      })
    }
  ],
  user_activities: [
    { id: 1, user_id: 2, activity_type: 'dsa_solved', description: 'Solved problem: Two Sum', created_at: new Date(Date.now() - 3600000) },
    { id: 2, user_id: 2, activity_type: 'aptitude_test', description: 'Completed Quantitative Aptitude test with 80%', created_at: new Date(Date.now() - 7200000) },
    { id: 3, user_id: 2, activity_type: 'interview_completed', description: 'Completed AI Mock Interview on Java (Score: 8.2/10)', created_at: new Date(Date.now() - 10800000) }
  ],
  daily_challenges: [
    { id: 1, challenge_date: new Date(), dsa_question_id: 1, aptitude_question_id: 1, title: 'Day 1 Power Start: Arrays & Time-Work', description: 'Solve Two Sum and the Time & Work challenge to keep your streak burning!', points: 30 }
  ],
  achievements: [
    { id: 1, code: 'FIRST_CODE', title: 'First Code Crack', description: 'Solved your first DSA problem', badge_icon: 'fa-code', category: 'dsa' },
    { id: 2, code: 'DSA_MASTER_10', title: 'Problem Solver', description: 'Solved 10 DSA questions', badge_icon: 'fa-laptop-code', category: 'dsa' },
    { id: 3, code: 'APTITUDE_ACE', title: 'Aptitude Ace', description: 'Scored 80%+ in an aptitude test', badge_icon: 'fa-brain', category: 'aptitude' },
    { id: 4, code: 'INTERVIEW_READY', title: 'Interview Pioneer', description: 'Completed an AI mock interview', badge_icon: 'fa-microphone', category: 'interview' },
    { id: 5, code: 'RESUME_BUILDER', title: 'Resume Architect', description: 'Saved placement resume', badge_icon: 'fa-file-lines', category: 'resume' },
    { id: 6, code: 'STREAK_7', title: 'Week Warrior', description: '7-day preparation streak', badge_icon: 'fa-fire', category: 'streak' }
  ],
  user_achievements: [
    { user_id: 2, achievement_id: 1, unlocked_at: new Date() },
    { user_id: 2, achievement_id: 3, unlocked_at: new Date() },
    { user_id: 2, achievement_id: 4, unlocked_at: new Date() },
    { user_id: 2, achievement_id: 5, unlocked_at: new Date() }
  ],
  placement_drives: [
    {
      id: 1,
      company_name: 'Tata Consultancy Services',
      role_title: 'Digital & Ninja Software Engineer',
      package_ctc: '7.5 LPA / 3.6 LPA',
      drive_date: new Date(Date.now() + 10 * 86400000),
      registration_deadline: new Date(Date.now() + 4 * 86400000),
      eligibility: 'B.Tech CS/IT/ECE with 60%+ throughout',
      venue_or_link: 'Medi-Caps Auditorium & TCS iON Portal',
      status: 'upcoming'
    },
    {
      id: 2,
      company_name: 'Infosys',
      role_title: 'Specialist Programmer (SP) & DSE',
      package_ctc: '9.5 LPA / 6.25 LPA',
      drive_date: new Date(Date.now() + 18 * 86400000),
      registration_deadline: new Date(Date.now() + 8 * 86400000),
      eligibility: 'B.Tech CS/IT with 65%+ and strong DSA',
      venue_or_link: 'Online Assessment via Infosys Springboard',
      status: 'upcoming'
    },
    {
      id: 3,
      company_name: 'Accenture',
      role_title: 'Associate Software Engineer',
      package_ctc: '4.5 - 6.5 LPA',
      drive_date: new Date(Date.now() + 25 * 86400000),
      registration_deadline: new Date(Date.now() + 14 * 86400000),
      eligibility: 'Open to all Engineering branches with 6.5+ CGPA',
      venue_or_link: 'Campus Placement Cell, Block B',
      status: 'upcoming'
    },
    {
      id: 4,
      company_name: 'Deloitte USI',
      role_title: 'Associate Analyst - Technology',
      package_ctc: '7.6 LPA',
      drive_date: new Date(Date.now() + 32 * 86400000),
      registration_deadline: new Date(Date.now() + 20 * 86400000),
      eligibility: 'B.Tech CS/IT/ECE with 7.0+ CGPA',
      venue_or_link: 'Virtual Onboarding & Medi-Caps T&P Hall',
      status: 'upcoming'
    }
  ]
};

// Resilient query wrapper: queries MySQL first; on connection error, resolves from in-memory fallback store
async function query(sql, params = []) {
  if (isDbConnected) {
    try {
      const [rows] = await pool.query(sql, params);
      return rows;
    } catch (err) {
      if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
        isDbConnected = false;
        console.warn('⚠️ [DB] MySQL connection lost. Switching to resilient store.');
      } else {
        throw err;
      }
    }
  }

  // Fallback simulator for common queries
  const cleanSql = sql.trim().toLowerCase();

  // Users lookup
  if (cleanSql.startsWith('select') && cleanSql.includes('from users')) {
    if (cleanSql.includes('email = ?')) {
      const email = (params[0] || '').toLowerCase().trim();
      const matched = memStore.users.filter(u => u.email.toLowerCase() === email);
      return matched.map(u => {
        const s = memStore.user_streaks.find(s => s.user_id === u.id) || { current_streak: 5, points: 450, last_active_date: new Date() };
        return { ...u, current_streak: s.current_streak, points: s.points, last_active_date: s.last_active_date };
      });
    }
    if (cleanSql.includes('enrollment_no = ?')) {
      const enroll = (params[0] || '').trim();
      return memStore.users.filter(u => u.enrollment_no === enroll);
    }
    if (cleanSql.includes('role = "student"') || cleanSql.includes("role = 'student'")) {
      return memStore.users.filter(u => u.role === 'student');
    }
    if (cleanSql.includes('id = ?')) {
      const id = parseInt(params[0], 10);
      const u = memStore.users.find(u => u.id === id);
      if (!u) return [];
      const p = memStore.user_profiles.find(p => p.user_id === id) || {};
      const s = memStore.user_streaks.find(s => s.user_id === id) || { current_streak: 5, points: 450, total_active_days: 28 };
      return [{ ...u, ...p, current_streak: s.current_streak, points: s.points, total_active_days: s.total_active_days }];
    }
    return memStore.users.map(u => {
      const s = memStore.user_streaks.find(s => s.user_id === u.id) || {};
      const solved = memStore.dsa_submissions.filter(sub => sub.user_id === u.id && sub.status === 'solved').length;
      return { ...u, points: s.points || 0, current_streak: s.current_streak || 1, dsa_solved: solved, aptitude_tests: 1 };
    });
  }

  // Insert User (Signup)
  if (cleanSql.startsWith('insert into users')) {
    const newId = memStore.users.length + 1;
    const newUser = {
      id: newId,
      name: params[0],
      email: (params[1] || '').toLowerCase().trim(),
      mobile: params[2],
      enrollment_no: params[3],
      branch: params[4],
      year: params[5],
      semester: params[6],
      section: params[7],
      password: params[8],
      role: 'student',
      created_at: new Date()
    };
    memStore.users.push(newUser);
    return { insertId: newId, affectedRows: 1 };
  }

  // Count queries
  if (cleanSql.startsWith('select count(*)')) {
    if (cleanSql.includes('from users')) return [{ count: memStore.users.length }];
    if (cleanSql.includes('from dsa_questions')) return [{ count: memStore.dsa_questions.length, total: memStore.dsa_questions.length }];
    if (cleanSql.includes('from aptitude_questions')) return [{ count: memStore.aptitude_questions.length }];
    if (cleanSql.includes('from companies')) return [{ count: memStore.companies.length }];
    if (cleanSql.includes('from aptitude_attempts')) return [{ count: memStore.aptitude_attempts.length }];
    if (cleanSql.includes('from interview_sessions')) return [{ count: memStore.interview_sessions.length }];
    if (cleanSql.includes('from placement_drives')) return [{ count: memStore.placement_drives.length }];
    if (cleanSql.includes('from dsa_submissions')) {
      const userId = params[0];
      const count = memStore.dsa_submissions.filter(s => s.user_id === userId && s.status === 'solved').length;
      return [{ count }];
    }
    return [{ count: 0 }];
  }

  // DSA Questions
  if (cleanSql.includes('from dsa_questions')) {
    if (cleanSql.includes('where q.id = ?') || cleanSql.includes('where id = ?')) {
      const q = memStore.dsa_questions.find(q => q.id === parseInt(params[0], 10));
      return q ? [{ ...q, is_solved: 1, is_bookmarked: 0 }] : [];
    }
    if (cleanSql.includes('where q.slug = ?') || cleanSql.includes('where slug = ?')) {
      const q = memStore.dsa_questions.find(q => q.slug === params[0]);
      return q ? [{ ...q, is_solved: 1, is_bookmarked: 0 }] : [];
    }
    return memStore.dsa_questions.map(q => ({
      ...q,
      is_solved: memStore.dsa_submissions.some(s => s.question_id === q.id && s.status === 'solved') ? 1 : 0,
      is_bookmarked: 0
    }));
  }

  // Aptitude Questions
  if (cleanSql.includes('from aptitude_questions')) {
    if (cleanSql.includes('where id in (?)') || cleanSql.includes('where id in')) {
      const ids = Array.isArray(params[0]) ? params[0] : [params[0]];
      return memStore.aptitude_questions.filter(q => ids.includes(q.id));
    }
    return memStore.aptitude_questions;
  }

  // Companies
  if (cleanSql.includes('from companies')) {
    if (cleanSql.includes('where c.id = ?') || cleanSql.includes('where id = ?')) {
      const c = memStore.companies.find(c => c.id === parseInt(params[0], 10));
      return c ? [c] : [];
    }
    if (cleanSql.includes('where c.slug = ?') || cleanSql.includes('where slug = ?')) {
      const c = memStore.companies.find(c => c.slug === params[0]);
      return c ? [c] : [];
    }
    return memStore.companies;
  }

  // Company questions
  if (cleanSql.includes('from company_questions')) {
    const compId = parseInt(params[0], 10);
    return memStore.company_questions.filter(q => !compId || q.company_id === compId);
  }

  // Placement Drives
  if (cleanSql.includes('from placement_drives')) {
    return memStore.placement_drives;
  }

  // Resumes
  if (cleanSql.includes('from resumes')) {
    const userId = params[0];
    const r = memStore.resumes.find(res => res.user_id === userId);
    return r ? [r] : [];
  }

  // Upsert Resumes
  if (cleanSql.startsWith('insert into resumes')) {
    const userId = params[0];
    const title = params[1];
    const resumeData = params[2];
    const atsScore = params[3];
    const feedback = params[4];
    const existingIdx = memStore.resumes.findIndex(r => r.user_id === userId);
    if (existingIdx >= 0) {
      memStore.resumes[existingIdx] = { ...memStore.resumes[existingIdx], title, resume_data: resumeData, ats_score: atsScore, feedback };
    } else {
      memStore.resumes.push({ id: memStore.resumes.length + 1, user_id: userId, title, resume_data: resumeData, ats_score: atsScore, feedback });
    }
    return { insertId: 1, affectedRows: 1 };
  }

  // Aptitude Attempts
  if (cleanSql.includes('from aptitude_attempts')) {
    return memStore.aptitude_attempts;
  }
  if (cleanSql.startsWith('insert into aptitude_attempts')) {
    const newAttempt = {
      id: memStore.aptitude_attempts.length + 1,
      user_id: params[0],
      category: params[1],
      difficulty: params[2],
      total_questions: params[3],
      correct_answers: params[4],
      incorrect_answers: params[5],
      unanswered: params[6],
      score_percentage: params[7],
      time_taken_seconds: params[8],
      created_at: new Date()
    };
    memStore.aptitude_attempts.push(newAttempt);
    return { insertId: newAttempt.id, affectedRows: 1 };
  }

  // Interview Sessions & Questions
  if (cleanSql.includes('from interview_sessions')) {
    return memStore.interview_sessions;
  }
  if (cleanSql.startsWith('insert into interview_sessions')) {
    const sessId = memStore.interview_sessions.length + 1;
    memStore.interview_sessions.push({
      id: sessId,
      user_id: params[0],
      topic: params[1],
      difficulty: params[2],
      total_questions: params[3],
      status: 'in_progress',
      created_at: new Date()
    });
    return { insertId: sessId, affectedRows: 1 };
  }
  if (cleanSql.startsWith('insert into interview_questions')) {
    const qId = memStore.interview_questions.length + 1;
    memStore.interview_questions.push({
      id: qId,
      session_id: params[0],
      question_number: params[1],
      question_text: params[2],
      difficulty: params[3],
      is_ai_generated: params[4],
      created_at: new Date()
    });
    return { insertId: qId, affectedRows: 1 };
  }
  if (cleanSql.includes('from interview_questions')) {
    const sessId = params[0];
    return memStore.interview_questions.filter(q => q.session_id === sessId);
  }

  // User Activities
  if (cleanSql.includes('from user_activities')) {
    return memStore.user_activities.map(a => {
      const u = memStore.users.find(u => u.id === a.user_id) || {};
      return { ...a, user_name: u.name || 'Student', user_email: u.email || '', enrollment_no: u.enrollment_no || '' };
    });
  }
  if (cleanSql.startsWith('insert into user_activities')) {
    memStore.user_activities.unshift({
      id: memStore.user_activities.length + 1,
      user_id: params[0],
      activity_type: params[1],
      description: params[2],
      metadata: params[3] || null,
      created_at: new Date()
    });
    return { insertId: memStore.user_activities.length, affectedRows: 1 };
  }

  // Daily Challenge
  if (cleanSql.includes('from daily_challenges')) {
    return memStore.daily_challenges.map(c => ({
      ...c,
      dsa_title: 'Two Sum',
      dsa_slug: 'two-sum',
      dsa_difficulty: 'Easy',
      apt_question: 'Time & Work quantitative problem',
      apt_category: 'Quantitative Aptitude'
    }));
  }

  // User Streaks
  if (cleanSql.includes('from user_streaks')) {
    const userId = params[0];
    const s = memStore.user_streaks.find(s => s.user_id === userId);
    return s ? [s] : [{ current_streak: 5, longest_streak: 14, points: 450, total_active_days: 28 }];
  }
  if (cleanSql.startsWith('update user_streaks')) {
    return { affectedRows: 1 };
  }

  // Achievements
  if (cleanSql.includes('from achievements')) {
    return memStore.achievements;
  }
  if (cleanSql.includes('from user_achievements')) {
    const userId = params[0];
    return memStore.user_achievements.filter(a => a.user_id === userId);
  }

  // DSA Submissions
  if (cleanSql.startsWith('insert into dsa_submissions')) {
    memStore.dsa_submissions.push({
      id: memStore.dsa_submissions.length + 1,
      user_id: params[0],
      question_id: params[1],
      language: params[2],
      code: params[3],
      status: params[4],
      notes: params[5]
    });
    return { insertId: memStore.dsa_submissions.length, affectedRows: 1 };
  }

  // Bookmarks
  if (cleanSql.includes('from bookmarks')) {
    return [];
  }
  if (cleanSql.startsWith('insert into bookmarks') || cleanSql.startsWith('delete from bookmarks')) {
    return { affectedRows: 1 };
  }

  // Delete records in admin panel
  if (cleanSql.startsWith('delete from users')) {
    const id = parseInt(params[0], 10);
    memStore.users = memStore.users.filter(u => u.id !== id);
    return { affectedRows: 1 };
  }
  if (cleanSql.startsWith('delete from dsa_questions')) {
    const id = parseInt(params[0], 10);
    memStore.dsa_questions = memStore.dsa_questions.filter(q => q.id !== id);
    return { affectedRows: 1 };
  }
  if (cleanSql.startsWith('delete from aptitude_questions')) {
    const id = parseInt(params[0], 10);
    memStore.aptitude_questions = memStore.aptitude_questions.filter(q => q.id !== id);
    return { affectedRows: 1 };
  }
  if (cleanSql.startsWith('delete from companies')) {
    const id = parseInt(params[0], 10);
    memStore.companies = memStore.companies.filter(c => c.id !== id);
    return { affectedRows: 1 };
  }
  if (cleanSql.startsWith('delete from placement_drives')) {
    const id = parseInt(params[0], 10);
    memStore.placement_drives = memStore.placement_drives.filter(d => d.id !== id);
    return { affectedRows: 1 };
  }

  // General fallback
  return [];
}

module.exports = {
  pool,
  query,
  testConnection,
  isConnected: () => isDbConnected
};
