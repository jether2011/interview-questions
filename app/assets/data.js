window.STUDY_DATA = {
  "generatedBy": "tools/build_study_data.py",
  "topics": [
    {
      "id": "java-fundamentals",
      "title": "Java Fundamentals",
      "category": "core",
      "summary": "Core Java object model, collections, exceptions, and language behavior.",
      "sourcePath": "../java-fundamentals.md",
      "diagram": "../diagrams/java-fundamentals-runtime.html",
      "questions": [
        {
          "category": "General",
          "question": "What are the four pillars of OOP?",
          "answer": "Encapsulation hides state behind controlled access, inheritance reuses behavior through an is-a relationship, polymorphism lets one interface have multiple implementations, and abstraction exposes essential behavior while hiding detail.",
          "references": [
            {
              "label": "Oracle Java tutorials",
              "url": "https://docs.oracle.com/javase/tutorial/java/concepts/"
            }
          ],
          "focus": "javac"
        },
        {
          "category": "General",
          "question": "Abstract class vs interface?",
          "answer": "Use an abstract class when closely related types share state or implementation; use an interface for a capability contract that unrelated types can implement. Java interfaces can have default and static methods, but they do not represent object state in the same way.",
          "references": [
            {
              "label": "Java interfaces",
              "url": "https://docs.oracle.com/javase/tutorial/java/IandI/createinterface.html"
            }
          ],
          "focus": "bytecode"
        },
        {
          "category": "General",
          "question": "How does HashMap work internally?",
          "answer": "HashMap hashes the key, selects a bucket, and resolves collisions with linked nodes that can treeify when buckets become large. Capacity, load factor, hash quality, and resizing drive performance.",
          "references": [
            {
              "label": "HashMap API",
              "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html"
            }
          ],
          "focus": "javac"
        },
        {
          "category": "General",
          "question": "Why override equals and hashCode together?",
          "answer": "Equal objects must produce equal hash codes or hash-based collections will look in the wrong bucket and fail to find logically equal keys. The reverse is not required: equal hash codes do not imply equality.",
          "references": [
            {
              "label": "Object contract",
              "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html"
            }
          ],
          "focus": "src"
        },
        {
          "category": "General",
          "question": "Checked vs unchecked exceptions?",
          "answer": "Checked exceptions are recoverable conditions enforced by the compiler, while unchecked exceptions usually indicate programming errors or runtime failures. Modern Java design favors using checked exceptions sparingly for genuinely recoverable external conditions.",
          "references": [
            {
              "label": "Java exceptions",
              "url": "https://docs.oracle.com/javase/tutorial/essential/exceptions/"
            }
          ],
          "focus": "src"
        },
        {
          "category": "General",
          "question": "How does polymorphism work in Java?",
          "answer": "The compiler validates the method against the reference type, while the JVM dispatches instance methods dynamically based on the runtime object type. Overloading is compile-time selection; overriding is runtime dispatch.",
          "references": [
            {
              "label": "Java inheritance",
              "url": "https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html"
            }
          ],
          "focus": "jvm"
        },
        {
          "category": "General",
          "question": "Why does Java avoid multiple class inheritance?",
          "answer": "It avoids the diamond ambiguity where two parent classes provide conflicting implementations. Interfaces can be multiple-inherited because Java defines explicit conflict-resolution rules for default methods.",
          "references": [
            {
              "label": "Java language specification",
              "url": "https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html"
            }
          ],
          "focus": "src"
        },
        {
          "category": "General",
          "question": "map vs flatMap in streams?",
          "answer": "map transforms each element one-to-one; flatMap transforms each element into a stream and flattens those streams into one. Use flatMap for nested or optional-like structures.",
          "references": [
            {
              "label": "Stream API",
              "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html"
            }
          ],
          "focus": "javac"
        }
      ],
      "sections": [
        {
          "title": "Tell Me About Yourself",
          "body": "**What interviewers want:** Concise story arc. Tech stack → seniority → impact → what you're looking for.\n\n**Template:**\n> \"I'm a senior software engineer with X years of experience, primarily building Java/Spring Boot microservices. At [Company], I led [impactful project], which [result — e.g., reduced latency by 40%, handled 10k RPS]. I'm experienced in distributed systems, cloud (AWS), and [blockchain/Kotlin/etc.]. I'm looking for a role where I can [lead technical decisions / work on challenging distributed problems / contribute to a growing product].\"\n\n**Tips:** Keep it under 2 minutes. Tailor to the job. End with why this company/role."
        },
        {
          "title": "OOP — 4 Pillars",
          "body": "The four pillars are the foundation of object-oriented design. Encapsulation protects internal state from invalid modification. Inheritance shares common behavior through hierarchies (use sparingly — prefer composition). Polymorphism allows the same interface to drive different behaviors at runtime, making code extensible without modification. Abstraction hides implementation details behind contracts, so callers depend on *what* a class does, not *how*. Together, they enable code that's modular, testable, and open for extension.\n\n### Encapsulation\nBundle data + behavior; hide internal state via access modifiers. Expose only what's needed.\n\n```java\npublic class BankAccount {\n    private BigDecimal balance; // hidden\n\n    public void deposit(BigDecimal amount) {\n        if (amount.compareTo(BigDecimal.ZERO) <= 0) throw new IllegalArgumentException();\n        this.balance = this.balance.add(amount);\n    }\n\n    public BigDecimal getBalance() { return balance; } // controlled read\n}\n```\n\n### Inheritance\nReuse behavior via `extends`. Establishes \"is-a\" relationship. Enables code reuse but creates tight coupling — prefer composition.\n\n```java\npublic abstract class Animal {\n    protected String name;\n    public abstract String makeSound();\n    public String describe() { return name + \" says \" + makeSound(); }\n}\n\npublic class Dog extends Animal {\n    @Override public String makeSound() { return \"Woof\"; }\n}\n```\n\n### Polymorphism\nOne interface, multiple implementations. Resolved at runtime via dynamic dispatch.\n\n```java\nList<Animal> animals = List.of(new Dog(), new Cat(), new Bird());\nanimals.forEach(a -> System.out.println(a.makeSound())); // each behaves differently\n```\n\n### Abstraction\nExpose **what** a component does, hide **how**. Achieved via interfaces and abstract classes.\n\n```java\npublic interface PaymentGateway {\n    PaymentResult charge(BigDecimal amount, String token);\n    void refund(String transactionId);\n}\n// Stripe, PayPal, etc. implement this — callers don't know which\n```"
        },
        {
          "title": "Polymorphism",
          "body": "Polymorphism means \"many forms\" — the same operation behaves differently based on the actual type. Static polymorphism (overloading) is resolved at compile time based on the declared parameter types. Dynamic polymorphism (overriding) is resolved at runtime based on the actual object type — this is what enables the Open/Closed Principle: you can add new behavior (new subclass) without changing existing code that uses the base reference.\n\nTwo forms:\n\n**Static (Compile-time) — Method Overloading:** same method name, different parameter signatures.\n```java\nclass Calculator {\n    int add(int a, int b)           { return a + b; }\n    double add(double a, double b)  { return a + b; }\n    int add(int a, int b, int c)    { return a + b + c; }\n}\n```\n\n**Dynamic (Runtime) — Method Overriding:** subclass provides its own implementation; JVM resolves based on actual object type, not reference type.\n```java\nAnimal animal = new Dog();     // reference type: Animal\nanimal.makeSound();            // calls Dog.makeSound() — resolved at runtime via vtable\n```\n\n**Covariant return types (Java 5+):** overriding method can return a subtype.\n```java\nclass Animal { Animal create() { return new Animal(); } }\nclass Dog extends Animal { @Override Dog create() { return new Dog(); } } // valid\n```"
        },
        {
          "title": "Dynamic Polymorphism & Advantages",
          "body": "**Dynamic polymorphism** = method dispatch at runtime using the **virtual method table (vtable)**. The JVM looks up the actual object's vtable, not the reference type's.\n\n**Advantages:**\n- **Open/Closed Principle** — add new types without changing existing code. Add `Parrot extends Animal` and all existing loops/collections work automatically.\n- **Testability** — swap implementations: `PaymentGateway gw = new MockGateway()`.\n- **Extensibility** — frameworks (Spring, Hibernate) rely on this to inject behavior (proxies, decorators).\n- **Code reuse** — shared algorithms work on any subtype.\n\n```java\n// Same method works for all current AND future implementations\npublic void processAll(List<Animal> animals) {\n    animals.forEach(Animal::makeSound); // no if/else, no switch\n}\n```"
        },
        {
          "title": "Loose Coupling",
          "body": "Coupling measures how much one class knows about another. Tight coupling creates a chain reaction: changing one class forces changes in all dependent classes. Loose coupling breaks this by introducing an abstraction (interface) between collaborators — the caller only knows the contract, not the implementation. This is what makes code testable (inject a mock), swappable (change DB without touching business logic), and independently deployable (microservices communicate via API contracts).\n\n**Tight coupling:** a class directly depends on a concrete implementation. Changing the dependency requires changing the caller.\n\n**Loose coupling:** depend on abstractions (interfaces). The caller doesn't know or care which implementation it gets.\n\n```java\n// Tight — hard to test, hard to change\nclass OrderService {\n    private MySQLOrderRepository repo = new MySQLOrderRepository(); // hardwired\n\n    public void place(Order order) {\n        repo.save(order);\n        new SmtpEmailService().send(order.getEmail(), \"Order placed\");\n    }\n}\n\n// Loose — testable, swappable\nclass OrderService {\n    private final OrderRepository repo;       // interface\n    private final NotificationService notifier; // interface\n\n    public OrderService(OrderRepository repo, NotificationService notifier) {\n        this.repo = repo;\n        this.notifier = notifier;\n    }\n\n    public void place(Order order) {\n        repo.save(order);\n        notifier.notify(order.getEmail(), \"Order placed\");\n    }\n}\n```\n\n**Benefits:** unit test with mocks, swap MySQL for MongoDB without touching `OrderService`, comply with Dependency Inversion Principle."
        },
        {
          "title": "Multiple Inheritance — Why Java Doesn't Support",
          "body": "Multiple inheritance of classes was deliberately omitted from Java to avoid the **Diamond Problem** — an inherent ambiguity that arises when a class inherits from two parents that both define the same method. C++ allows it but requires explicit disambiguation, which adds cognitive overhead and bugs. Java's solution is clean: a class inherits implementation from *one* parent (via `extends`), but can fulfill multiple *contracts* (via `implements`). Java 8 default methods reopened a limited form of multiple inheritance for behavior, with the rule that the implementing class must explicitly resolve conflicts.\n\nJava does **not** allow a class to extend more than one class because of the **Diamond Problem**.\n\n```\n      A\n    /   \\\n   B     C      B and C both override A.method()\n    \\   /\n      D          Which version does D inherit?\n```\n\nThe compiler cannot deterministically decide — this creates ambiguity. Languages like C++ allow it but require explicit disambiguation, which adds complexity and bugs.\n\n**Java's solution:** Classes use single inheritance. **Multiple interface implementation** is allowed because interfaces historically had no state and no method bodies (before Java 8 default methods).\n\n**With Java 8 default methods**, if two interfaces declare the same `default` method, the **implementing class must override it** — the compiler forces disambiguation."
        },
        {
          "title": "Abstract Class vs Interface",
          "body": "Use an **abstract class** when you have shared state (instance fields) or a partial implementation that subclasses should inherit and extend. Use an **interface** when you want to define a capability contract that unrelated classes can implement — a class can implement multiple interfaces but extend only one abstract class. Since Java 8, interfaces can have `default` methods (implementations), blurring the line; the key remaining differences are: interfaces can't have instance state, and a class can only extend one class but implement many interfaces.\n\n| | Abstract Class | Interface |\n|---|---|---|\n| Instance fields | Yes | No (constants only: `public static final`) |\n| Constructor | Yes | No |\n| Method types | Abstract + concrete | Abstract + `default` + `static` + `private` (Java 9+) |\n| Inheritance | Single (`extends`) | Multiple (`implements`) |\n| Access modifiers | Any | `public` by default |\n| `extends`/`implements` | Class extends 1 abstract class | Class implements N interfaces |\n| When to use | Shared state + partial implementation | Contract / capability |\n\n```java\n// Abstract class — share state and partial implementation\nabstract class BaseRepository<T, ID> {\n    protected final EntityManager em;\n\n    BaseRepository(EntityManager em) { this.em = em; }\n\n    public void save(T entity) { em.persist(entity); } // concrete\n\n    public abstract T findById(ID id);                  // subclass implements\n}\n\n// Interface — define a contract\ninterface Auditable {\n    LocalDateTime getCreatedAt();\n    LocalDateTime getUpdatedAt();\n    default String auditSummary() {\n        return \"Created: \" + getCreatedAt() + \", Updated: \" + getUpdatedAt();\n    }\n}\n```\n\n**Rule of thumb:** Start with an interface. Use abstract class only when you need shared state or a non-trivial partial implementation."
        },
        {
          "title": "ArrayList vs LinkedList",
          "body": "The answer to \"which is faster?\" depends entirely on the operation. `ArrayList` is backed by a contiguous array — index access (`get(i)`) is O(1) and CPU cache-friendly because elements are adjacent in memory. `LinkedList` is a doubly-linked list — each node holds data plus two pointers, scattered across the heap. Despite theoretical O(1) insertion at both ends, `LinkedList` is almost always slower in practice due to poor cache locality and pointer-chasing overhead. **Default choice is always `ArrayList`** — only reach for `LinkedList` when you truly need constant-time queue/deque operations at both ends.\n\n| Operation | ArrayList | LinkedList |\n|---|---|---|\n| `get(index)` | **O(1)** — direct array offset | O(n) — traverse from head |\n| `add(end)` | O(1) amortized — occasional resize | **O(1)** — append to tail |\n| `add(middle)` | O(n) — shifts elements right | O(n) to find + **O(1)** to link |\n| `remove(middle)` | O(n) — shifts left | O(n) to find + **O(1)** to unlink |\n| Memory | Compact — contiguous array | Extra overhead: 2 pointers per node (~48 bytes vs 16) |\n| Cache performance | **Excellent** — CPU cache-friendly | Poor — nodes scattered in heap |\n| Iterator | Fast | Fast |\n\n**Internal:** `ArrayList` backs a `Object[]` array. When full, creates a new array 1.5× larger and copies. Default capacity: 10.\n\n`LinkedList` is a doubly-linked list. Also implements `Deque` — useful as a queue/stack.\n\n**Default choice: `ArrayList`**. Use `LinkedList` only when you have frequent insertions/deletions at both ends (queue/deque behavior) and no random access.\n\n```java\n// When LinkedList makes sense\nDeque<Task> taskQueue = new LinkedList<>();\ntaskQueue.offerFirst(urgentTask);   // O(1) prepend\ntaskQueue.pollLast();               // O(1) remove from end\n```"
        },
        {
          "title": "HashSet vs TreeSet",
          "body": "Both implement `Set` (no duplicates), but with very different trade-offs. `HashSet` uses a `HashMap` internally — O(1) average for add/contains/remove, but no ordering. `TreeSet` uses a Red-Black Tree (`TreeMap`) — O(log n) for all operations but maintains natural sort order, enabling range queries (`headSet`, `tailSet`, `subSet`). A third option, `LinkedHashSet`, provides O(1) operations with **insertion-order iteration** — useful when you need a fast, ordered-by-insertion unique collection. Choose based on whether you need ordering and what kind.\n\n| | HashSet | TreeSet |\n|---|---|---|\n| Backed by | `HashMap` | `TreeMap` (Red-Black Tree) |\n| Order | None (insertion order not preserved) | **Natural order** or `Comparator` |\n| `contains`, `add`, `remove` | **O(1)** average | O(log n) |\n| Null | Allows **one** null | Throws `NullPointerException` |\n| `first()`, `last()`, `range queries` | Not supported | **Supported** |\n| Use when | Fast lookup, no order needed | Sorted iteration, range queries |\n\n**LinkedHashSet** is a middle ground: O(1) operations + **insertion-order** iteration.\n\n```java\n// HashSet\nSet<String> fastLookup = new HashSet<>(List.of(\"apple\", \"banana\", \"cherry\"));\nfastLookup.contains(\"banana\"); // O(1)\n\n// TreeSet — sorted\nNavigableSet<Integer> sorted = new TreeSet<>(List.of(5, 2, 8, 1));\nsorted.first();                // 1\nsorted.headSet(5);             // [1, 2]\nsorted.subSet(2, 8);           // [2, 5]\n```"
        },
        {
          "title": "HashMap Internals",
          "body": "HashMap uses a hash table — an array where each slot (bucket) is identified by `hash(key) % capacity`. Collisions (multiple keys mapping to the same bucket) are handled initially with a linked list. When a bucket grows beyond 8 entries, it's converted to a Red-Black Tree for O(log N) worst-case instead of O(N). The load factor (default 0.75) controls when the array is resized — at 75% capacity, the map doubles in size and rehashes all entries. Understanding this helps explain why equals()/hashCode() contracts are critical: a broken hashCode causes keys to land in the wrong bucket, making them unfindable.\n\n**Structure:** Array of `Node<K,V>[]` (buckets). Each bucket is either a linked list or a Red-Black Tree.\n\n**`put(key, value)` flow:**\n1. Compute `hash = key.hashCode()` → mix bits: `(h ^ (h >>> 16))`\n2. `index = hash & (capacity - 1)` — bucket index\n3. If bucket empty → insert `Node`\n4. If bucket has entries → check each with `equals()`\n   - Key found → update value\n   - Not found → append to chain\n5. If chain length ≥ **8** AND capacity ≥ 64 → convert to **Red-Black Tree** (treeify)\n6. If chain length ≤ **6** after removal → convert back to linked list (untreeify)\n7. If `size > capacity × loadFactor (0.75)` → **resize** (double capacity, rehash)\n\n**Default capacity:** 16. **Load factor:** 0.75 (balances time vs space).\n\n```java\n// The contract you MUST follow:\n// If a.equals(b) then a.hashCode() == b.hashCode()   → REQUIRED\n// If a.hashCode() == b.hashCode() then a.equals(b)   → NOT required (collision OK)\n\n// Example: broken contract causes lost keys\nclass Point {\n    int x, y;\n    @Override public boolean equals(Object o) {\n        Point p = (Point) o;\n        return x == p.x && y == p.y;\n    }\n    // Missing hashCode! equals says (1,1) == (1,1) but they end up in different buckets\n}\n\n// Correct:\n@Override public int hashCode() { return Objects.hash(x, y); }\n```\n\n**`ConcurrentHashMap`** — thread-safe. Uses segment-level locking (Java 7) or CAS + bin-level synchronization (Java 8+). Does not allow null keys/values."
        },
        {
          "title": "Checked vs Unchecked Exception",
          "body": "Java's exception model distinguishes between failures the caller should anticipate and recover from (checked), and programming bugs that represent incorrect usage (unchecked). Checked exceptions force the caller to make an explicit decision — either handle it or propagate it. Unchecked exceptions (RuntimeException subclasses) are not forced on callers because they typically represent bugs that can't be meaningfully handled at the call site. Modern Java practice tends toward unchecked exceptions for most business logic, wrapping checked exceptions when they cross abstraction boundaries.\n\n| | Checked | Unchecked |\n|---|---|---|\n| Extends | `Exception` | `RuntimeException` (also extends `Exception`) |\n| Compiler enforces | **Yes** — must catch or declare `throws` | No |\n| Represents | External failure (recoverable) | Programming bug (usually unrecoverable) |\n| Examples | `IOException`, `SQLException`, `ParseException` | `NullPointerException`, `ArrayIndexOutOfBoundsException`, `IllegalArgumentException` |\n\n```java\n// Checked — caller must handle\npublic String readFile(Path path) throws IOException {\n    return Files.readString(path); // IOException is checked\n}\n\n// Unchecked — caller's choice to handle\npublic void setAge(int age) {\n    if (age < 0) throw new IllegalArgumentException(\"Age cannot be negative: \" + age);\n}\n```\n\n**Best practices:**\n- Use checked exceptions for recoverable conditions (file not found → ask for another path)\n- Use unchecked for programming errors (null reference, invalid argument)\n- Wrap checked in custom runtime exceptions in service layers (avoids `throws` pollution)\n- Never catch `Exception` or `Throwable` silently\n\n**try-with-resources (Java 7+):** automatically closes `AutoCloseable` resources.\n```java\ntry (InputStream is = new FileInputStream(\"file.txt\");\n     BufferedReader reader = new BufferedReader(new InputStreamReader(is))) {\n    return reader.readLine();\n} // is and reader closed even if exception thrown\n```"
        },
        {
          "title": "synchronized",
          "body": "`synchronized` is Java's built-in mutual exclusion mechanism. It guarantees two things: **atomicity** (the block executes as an indivisible unit) and **visibility** (all writes made inside the block are visible to other threads that subsequently acquire the same lock). It's simple to use but inflexible — you can't time out, you can't be interrupted while waiting, and there's no way to have separate read and write locks. For those capabilities, use `java.util.concurrent.locks.ReentrantLock` or `ReadWriteLock`.\n\n`synchronized` acquires an **intrinsic lock (monitor)** on an object. Only one thread can hold it at a time — all others **block** (enter BLOCKED state).\n\n```java\nclass Counter {\n    private int count = 0;\n\n    // Method-level: lock on 'this'\n    public synchronized void increment() { count++; }\n\n    // Block-level: explicit lock object (better granularity)\n    private final Object lock = new Object();\n    public void decrement() {\n        synchronized (lock) { count--; }\n    }\n\n    // Static synchronized: lock on Class object\n    public static synchronized void staticOp() { ... }\n}\n```\n\n**How `count++` without sync fails:**\n1. Thread A reads `count` = 5 into register\n2. Thread B reads `count` = 5 into register\n3. Thread A writes `count` = 6\n4. Thread B writes `count` = 6  ← lost update! Expected: 7\n\n**synchronized vs Lock:**\n- `synchronized` is simpler; lock released automatically\n- `ReentrantLock` supports `tryLock(timeout)`, `lockInterruptibly()`, `ReadWriteLock`\n\n```java\nReentrantLock lock = new ReentrantLock();\nif (lock.tryLock(100, TimeUnit.MILLISECONDS)) {\n    try { doWork(); }\n    finally { lock.unlock(); } // ALWAYS release in finally\n}\n```"
        },
        {
          "title": "CountDownLatch",
          "body": "`CountDownLatch` is a synchronization barrier that lets a thread (typically main) wait until a set of other threads complete their work. Think of it as a countdown timer: initialize it with N, each worker calls `countDown()` when done, and the waiting thread blocks on `await()` until the count hits zero. It's **one-time use** — the count can't be reset. For a reusable barrier where N threads all wait for each other at the same point repeatedly (like parallel processing phases), use `CyclicBarrier` instead.\n\n`CountDownLatch` blocks one or more threads until a count reaches zero. **One-time use** (cannot be reset).\n\n```java\nint workerCount = 5;\nCountDownLatch latch = new CountDownLatch(workerCount);\nExecutorService executor = Executors.newFixedThreadPool(workerCount);\n\nfor (int i = 0; i < workerCount; i++) {\n    executor.submit(() -> {\n        try {\n            performWork(); // each worker does its job\n        } finally {\n            latch.countDown(); // decrement regardless of outcome\n        }\n    });\n}\n\nlatch.await(30, TimeUnit.SECONDS); // main thread waits (with timeout)\nSystem.out.println(\"All workers finished\");\nexecutor.shutdown();\n```\n\n**Use cases:** wait for all microservice dependencies to warm up, parallelize initialization tasks, test synchronization barriers.\n\n**`CyclicBarrier`** — reusable; all threads wait for each other at a checkpoint. Good for iterative algorithms (phases).\n\n```java\nCyclicBarrier barrier = new CyclicBarrier(3, () -> System.out.println(\"Phase complete\"));\n// Each thread calls barrier.await() — all 3 must arrive before any continues\n```"
        },
        {
          "title": "map() vs flatMap()",
          "body": "`map` transforms each element to exactly one result — it's a 1-to-1 mapping. `flatMap` transforms each element into a *collection of results* and then **flattens** all those collections into a single stream — it's 1-to-many followed by concatenation. The clearest way to remember: if your mapping function returns `Stream<T>`, `Optional<T>`, or `List<T>` and you don't want a `Stream<Stream<T>>` (nested structure), use `flatMap`. The same concept applies to `Optional.flatMap` (avoids `Optional<Optional<T>>`) and reactor's `flatMap` for async composition.\n\n**`map`:** 1-to-1 transformation. Each element → one result. Returns `Stream<R>`.\n\n**`flatMap`:** 1-to-many + **flatten**. Each element → a Stream. All streams concatenated into one. Returns `Stream<R>`.\n\n```java\nList<String> sentences = List.of(\"Hello World\", \"Java Streams\");\n\n// map → Stream<String[]>  (stream of arrays, NOT what we want to count words)\nsentences.stream().map(s -> s.split(\" \")); // Stream<String[]>\n\n// flatMap → Stream<String> (each array flattened into individual words)\nlong wordCount = sentences.stream()\n    .flatMap(s -> Arrays.stream(s.split(\" \")))\n    .count(); // 4\n\n// Another example: flatten nested lists\nList<List<Integer>> nested = List.of(List.of(1, 2), List.of(3, 4), List.of(5));\nList<Integer> flat = nested.stream()\n    .flatMap(Collection::stream)\n    .collect(Collectors.toList()); // [1, 2, 3, 4, 5]\n\n// Optional.flatMap: avoid nested Optional<Optional<T>>\nOptional<String> result = Optional.of(\"user\")\n    .flatMap(u -> findUser(u))      // returns Optional<User>\n    .flatMap(User::getEmail);       // returns Optional<String>\n```\n\n**Rule:** if the mapping function returns `Collection<T>` or `Stream<T>` and you want a flat `Stream<T>`, use `flatMap`."
        },
        {
          "title": "Two Interfaces Same Method",
          "body": "When a class implements two interfaces that declare the same method signature, the outcome depends on whether the methods are abstract or provide `default` implementations. For abstract methods, there's no conflict — the class simply provides one implementation that satisfies both interface contracts simultaneously. For `default` methods, there *is* a conflict because the class would otherwise inherit two implementations; Java forces you to explicitly override and choose (or combine) them. This demonstrates Java's approach to the Diamond Problem for interfaces.\n\n### If the method is abstract (no default implementation):\n\n```java\ninterface Flyable { void move(); }\ninterface Swimmable { void move(); }\n\nclass Duck implements Flyable, Swimmable {\n    @Override\n    public void move() {\n        // Only ONE implementation needed — no conflict for abstract methods\n        System.out.println(\"Duck moves\");\n    }\n}\n```\n\nNo ambiguity — the class simply provides one implementation that satisfies both interfaces."
        },
        {
          "title": "Default Method Conflict",
          "body": "Java's default method conflict resolution follows three priority rules, applied in order. First: a concrete class method always wins over any interface default (the class has spoken). Second: a more specific interface wins over a more general one (specialization takes precedence). Third: if neither rule resolves the conflict, the compiler forces you to override the method and choose explicitly using `InterfaceName.super.method()` syntax. This makes the programmer's intent explicit and avoids silent ambiguity.\n\n### If both interfaces provide a `default` implementation:\n\n```java\ninterface A { default void test() { System.out.println(\"A\"); } }\ninterface B { default void test() { System.out.println(\"B\"); } }\n\n// Compile error if you don't override:\nclass C implements A, B {\n    @Override\n    public void test() {\n        A.super.test(); // explicitly choose A's version\n        // or B.super.test(); or your own logic\n    }\n}\n```\n\n**Rules Java follows (priority order):**\n1. **Class wins** — a concrete method in the class always wins over interface defaults\n2. **More specific interface wins** — if interface B extends A and both define the default, B's wins\n3. **Must explicitly override** — if neither rule resolves it, compiler error forces you to disambiguate"
        },
        {
          "title": "Java 8+ Features",
          "body": "Java 8 was a landmark release that brought functional programming idioms to Java. **Streams** enable declarative data processing pipelines — filter, map, collect — without mutable state or explicit loops. **Lambdas** make anonymous functions first-class values, enabling concise callback syntax. **Optional** provides a type-safe way to express \"possibly absent\" values, replacing null returns. Later versions added **Records** (Java 16) for concise immutable data carriers, **Sealed Classes** (Java 17) for exhaustive type hierarchies with pattern matching, and **Text Blocks** (Java 15) for multiline strings. Understanding which version introduced what is commonly tested in senior interviews.\n\n### Streams\n```java\nList<Order> highValue = orders.stream()\n    .filter(o -> o.getTotal().compareTo(new BigDecimal(\"1000\")) > 0)\n    .sorted(Comparator.comparing(Order::getTotal).reversed())\n    .limit(10)\n    .collect(Collectors.toList());\n\n// Collectors\nMap<OrderStatus, List<Order>> byStatus = orders.stream()\n    .collect(Collectors.groupingBy(Order::getStatus));\n\nMap<OrderStatus, Long> countByStatus = orders.stream()\n    .collect(Collectors.groupingBy(Order::getStatus, Collectors.counting()));\n```\n\n### Optional — avoid NullPointerException\n```java\nOptional<User> user = userRepository.findById(id);\nString email = user\n    .filter(u -> u.isActive())\n    .map(User::getEmail)\n    .orElseThrow(() -> new UserNotFoundException(id));\n```\n\n### Method References\n```java\nList<String> names = users.stream()\n    .map(User::getName)          // instance method reference\n    .sorted(String::compareTo)   // instance method reference\n    .collect(Collectors.toList());\n```\n\n### Records (Java 16+)\n```java\npublic record Point(double x, double y) {\n    // Compact constructor for validation\n    public Point {\n        if (x < 0 || y < 0) throw new IllegalArgumentException(\"Negative coordinates\");\n    }\n}\n// Automatic: equals, hashCode, toString, getters (x(), y()), constructor\n```\n\n### Sealed Classes (Java 17+)\n```java\npublic sealed interface Shape permits Circle, Rectangle, Triangle {}\npublic record Circle(double radius) implements Shape {}\npublic record Rectangle(double w, double h) implements Shape {}\n\n// Pattern matching exhaustive switch\ndouble area = switch (shape) {\n    case Circle c    -> Math.PI * c.radius() * c.radius();\n    case Rectangle r -> r.w() * r.h();\n    case Triangle t  -> t.base() * t.height() / 2;\n}; // no default needed — compiler knows all cases\n```\n\n### Text Blocks (Java 15+)\n```java\nString json = \"\"\"\n        {\n            \"name\": \"Alice\",\n            \"age\": 30\n        }\n        \"\"\";\n```"
        },
        {
          "title": "equals() & hashCode() Contract",
          "body": "The `equals()`/`hashCode()` contract is one of the most practically important Java contracts to understand. These two methods must be consistent: if `a.equals(b)` returns true, then `a.hashCode()` **must** equal `b.hashCode()`. The reverse is not required (collisions are acceptable). Violating this contract silently breaks `HashMap`, `HashSet`, and `Hashtable` — objects that are \"equal\" can't be found because they land in different buckets. The classic bug: override `equals` (to define domain equality) but forget `hashCode` — your objects appear equal by `equals` but HashMap treats them as different keys.\n\n**Contract:**\n- If `a.equals(b)` → `a.hashCode() == b.hashCode()` **(REQUIRED)**\n- If `a.hashCode() == b.hashCode()` → `a.equals(b)` **(NOT required — collisions OK)**\n- `equals` must be: reflexive, symmetric, transitive, consistent, and `x.equals(null)` = false\n\n```java\npublic class Order {\n    private final Long id;\n    private final String customerEmail;\n\n    @Override\n    public boolean equals(Object o) {\n        if (this == o) return true;\n        if (!(o instanceof Order)) return false;\n        Order other = (Order) o;\n        return Objects.equals(id, other.id);\n    }\n\n    @Override\n    public int hashCode() {\n        return Objects.hash(id); // same fields as equals\n    }\n}\n```\n\n**Common mistake:** override `equals` but not `hashCode` → objects equal by `equals` end up in different HashMap buckets → **can't be found in HashMap/HashSet**."
        },
        {
          "title": "Immutable Classes",
          "body": "Immutable objects are inherently thread-safe because no thread can modify their state — eliminating the entire class of bugs related to shared mutable state. They also make great keys in `HashMap`/`HashSet` (their hash code never changes after insertion), and are safe to share across threads or cache without defensive copying. Java's `String`, `Integer`, `BigDecimal`, `LocalDate`, and all records are immutable. The recipe is consistent: final class, private final fields, no setters, defensive copies of any mutable inputs/outputs, and \"modification\" methods that return new instances.\n\nAn immutable class cannot be changed after construction. Thread-safe by nature.\n\n```java\npublic final class Money {             // 1. final class (no subclassing)\n    private final Currency currency;   // 2. private final fields\n    private final BigDecimal amount;\n\n    public Money(Currency currency, BigDecimal amount) {\n        this.currency = currency;\n        this.amount = amount.setScale(2, RoundingMode.HALF_UP);\n    }\n\n    public Money add(Money other) {\n        if (!this.currency.equals(other.currency)) throw new CurrencyMismatchException();\n        return new Money(currency, this.amount.add(other.amount)); // 3. return new instance\n    }\n\n    // 4. No setters\n    // 5. Defensive copy for mutable fields\n    public BigDecimal getAmount() { return amount; } // BigDecimal is immutable — OK\n}\n```\n\n**Rules for immutability:**\n1. `final` class (prevent subclass mutation)\n2. `private final` fields\n3. No setters\n4. Initialize all fields in constructor\n5. Defensive copy for mutable fields (arrays, dates, collections)\n6. Return new instances from \"modification\" methods"
        },
        {
          "title": "JVM Memory & GC",
          "body": "Understanding JVM memory helps diagnose production issues. `OutOfMemoryError: Java heap space` → heap is full, likely a memory leak or undersized `-Xmx`. `OutOfMemoryError: Metaspace` → too many classes loaded (check for classloader leaks, dynamic proxy generation). `StackOverflowError` → infinite recursion (too many stack frames). GC pauses are the other key concern: long Stop-the-World pauses cause timeouts and latency spikes. G1 is the default from Java 9 and handles most workloads well. ZGC is the choice for latency-critical services (p99 latency under 1ms even with large heaps).\n\n**JVM Memory Areas:**\n```\n┌─────────────────────────────────────────────────────┐\n│ Heap                                                │\n│  ┌──────────────────┐  ┌──────────────────────────┐ │\n│  │   Young Gen      │  │       Old Gen             │ │\n│  │  Eden│S0│S1      │  │  Long-lived objects       │ │\n│  └──────────────────┘  └──────────────────────────┘ │\n├─────────────────────────────────────────────────────┤\n│ Metaspace (Java 8+) — class metadata, method area  │\n├─────────────────────────────────────────────────────┤\n│ JVM Stack (per thread) — frames, local vars         │\n├─────────────────────────────────────────────────────┤\n│ Native Stack, PC Register (per thread)              │\n└─────────────────────────────────────────────────────┘\n```\n\n**GC Types:**\n- **Minor GC** — collects Young Gen (Eden + Survivors). Fast. Frequent.\n- **Major GC** — collects Old Gen. Slower.\n- **Full GC** — both. Stop-the-world pause. Avoid in production.\n\n**Modern Collectors:**\n| Collector | Goal | Use case |\n|---|---|---|\n| G1 (default Java 9+) | Balanced throughput + latency | General purpose |\n| ZGC (Java 15+ production) | < 1ms pauses | Low-latency services |\n| Shenandoah | Concurrent compaction | Similar to ZGC |\n| Parallel GC | Max throughput | Batch processing |\n\n**Object lifecycle:** Eden → S0/S1 (surviving minor GC → age++) → Old Gen (age > threshold, default 15).\n\n**`-Xms` / `-Xmx`** — initial/max heap. Always set equal in production to avoid resizing pauses."
        }
      ],
      "references": [
        {
          "label": "Oracle Java tutorials",
          "url": "https://docs.oracle.com/javase/tutorial/java/concepts/"
        },
        {
          "label": "Java interfaces",
          "url": "https://docs.oracle.com/javase/tutorial/java/IandI/createinterface.html"
        },
        {
          "label": "HashMap API",
          "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html"
        },
        {
          "label": "Object contract",
          "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html"
        },
        {
          "label": "Java exceptions",
          "url": "https://docs.oracle.com/javase/tutorial/essential/exceptions/"
        },
        {
          "label": "Java inheritance",
          "url": "https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html"
        },
        {
          "label": "Java language specification",
          "url": "https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html"
        },
        {
          "label": "Stream API",
          "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Java Fundamentals visual model",
          "diagram": "../diagrams/java-fundamentals-runtime.html",
          "nodes": [
            {
              "id": "src",
              "label": "Java Source",
              "sublabel": "types + objects",
              "explanation": "Java source expresses classes, interfaces, generics, exceptions, and object relationships.",
              "type": "external"
            },
            {
              "id": "javac",
              "label": "javac",
              "sublabel": "compile-time checks",
              "explanation": "The compiler checks types, overloads, checked exceptions, and generic constraints.",
              "type": "backend"
            },
            {
              "id": "bytecode",
              "label": "Bytecode",
              "sublabel": "portable class files",
              "explanation": "Bytecode is the portable instruction format executed by the JVM.",
              "type": "database"
            },
            {
              "id": "jvm",
              "label": "JVM",
              "sublabel": "classloading + execution",
              "explanation": "The JVM loads classes, verifies bytecode, and executes or compiles hot methods.",
              "type": "backend"
            },
            {
              "id": "memory",
              "label": "Heap + Stack",
              "sublabel": "objects + frames",
              "explanation": "Objects live in the heap; method frames and local references live on thread stacks.",
              "type": "database"
            },
            {
              "id": "gc",
              "label": "Garbage Collector",
              "sublabel": "automatic reclamation",
              "explanation": "The GC reclaims unreachable objects and influences pause time and throughput.",
              "type": "cloud"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "src",
          "label": "Java Source",
          "sublabel": "types + objects",
          "explanation": "Java source expresses classes, interfaces, generics, exceptions, and object relationships.",
          "type": "external"
        },
        {
          "id": "javac",
          "label": "javac",
          "sublabel": "compile-time checks",
          "explanation": "The compiler checks types, overloads, checked exceptions, and generic constraints.",
          "type": "backend"
        },
        {
          "id": "bytecode",
          "label": "Bytecode",
          "sublabel": "portable class files",
          "explanation": "Bytecode is the portable instruction format executed by the JVM.",
          "type": "database"
        },
        {
          "id": "jvm",
          "label": "JVM",
          "sublabel": "classloading + execution",
          "explanation": "The JVM loads classes, verifies bytecode, and executes or compiles hot methods.",
          "type": "backend"
        },
        {
          "id": "memory",
          "label": "Heap + Stack",
          "sublabel": "objects + frames",
          "explanation": "Objects live in the heap; method frames and local references live on thread stacks.",
          "type": "database"
        },
        {
          "id": "gc",
          "label": "Garbage Collector",
          "sublabel": "automatic reclamation",
          "explanation": "The GC reclaims unreachable objects and influences pause time and throughput.",
          "type": "cloud"
        }
      ]
    },
    {
      "id": "java-multithreading",
      "title": "Java Multithreading",
      "category": "core",
      "summary": "Concurrency primitives, Java Memory Model, deadlocks, virtual threads, and scaling.",
      "sourcePath": "../java-multithreading.md",
      "diagram": "../diagrams/java-concurrency-model.html",
      "questions": [
        {
          "category": "General",
          "question": "What happens when threads contend for a lock?",
          "answer": "Threads that cannot acquire the monitor or lock block or park, creating context switches and reduced parallelism. As contention grows, throughput can fall even when CPU is underutilized.",
          "references": [
            {
              "label": "Java concurrency",
              "url": "https://docs.oracle.com/javase/tutorial/essential/concurrency/"
            }
          ],
          "focus": "threads"
        },
        {
          "category": "General",
          "question": "synchronized vs ReentrantLock?",
          "answer": "synchronized is simpler and JVM-managed; ReentrantLock adds explicit lock/unlock, tryLock, timed waits, fairness options, and multiple conditions. Prefer synchronized unless the extra control is required.",
          "references": [
            {
              "label": "ReentrantLock API",
              "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html"
            }
          ],
          "focus": "scheduler"
        },
        {
          "category": "General",
          "question": "What does volatile guarantee?",
          "answer": "volatile guarantees visibility and ordering around the volatile variable, but not atomicity for compound operations such as increment. Use atomics or locks for read-modify-write sequences.",
          "references": [
            {
              "label": "JLS memory model",
              "url": "https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html"
            }
          ],
          "focus": "locks"
        },
        {
          "category": "General",
          "question": "What is the Java Memory Model?",
          "answer": "It defines when actions in one thread become visible and ordered relative to actions in another through happens-before relationships. Without correct synchronization, threads can observe stale or partially ordered state.",
          "references": [
            {
              "label": "JLS chapter 17",
              "url": "https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html"
            }
          ],
          "focus": "threads"
        },
        {
          "category": "General",
          "question": "CountDownLatch vs CyclicBarrier?",
          "answer": "CountDownLatch is a one-shot wait for N events; CyclicBarrier lets a fixed group of threads wait for each other at a reusable synchronization point.",
          "references": [
            {
              "label": "java.util.concurrent",
              "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html"
            }
          ],
          "focus": "threads"
        },
        {
          "category": "General",
          "question": "How do you prevent deadlock?",
          "answer": "Establish a global lock ordering, keep critical sections small, avoid calling alien code while holding locks, use timeouts, and detect cycles in diagnostics. The most reliable strategy is prevention by ordering.",
          "references": [
            {
              "label": "Java concurrency tutorial",
              "url": "https://docs.oracle.com/javase/tutorial/essential/concurrency/deadlock.html"
            }
          ],
          "focus": "locks"
        },
        {
          "category": "General",
          "question": "How do virtual threads change server design?",
          "answer": "Virtual threads make blocking-style code cheap enough for high concurrency because the JVM schedules many virtual threads over fewer carrier threads. They do not remove the need for backpressure, pool sizing, or correct synchronization.",
          "references": [
            {
              "label": "JEP 444",
              "url": "https://openjdk.org/jeps/444"
            }
          ],
          "focus": "scheduler"
        },
        {
          "category": "General",
          "question": "How handle 10k RPS in Java?",
          "answer": "First measure the bottleneck. Typical answers combine horizontal scaling, connection/thread-pool tuning, nonblocking IO or virtual threads, caching, async work, backpressure, and database capacity planning.",
          "references": [
            {
              "label": "Java performance",
              "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html"
            }
          ],
          "focus": "threads"
        }
      ],
      "sections": [
        {
          "title": "Thread Lifecycle",
          "body": "Understanding thread states is essential for diagnosing concurrency issues with tools like `jstack` or VisualVM. A thread in BLOCKED state is waiting for a monitor lock (another thread holds `synchronized`). WAITING means it called `wait()`, `join()`, or `park()` — indefinitely waiting for a signal. TIMED_WAITING is similar but with a deadline. High counts of BLOCKED threads in `jstack` output indicate contention on a lock — a classic symptom of thread contention.\n\n```\nNEW ──► RUNNABLE ──► RUNNING\n                        │\n              ┌─────────┼─────────────┐\n              ▼         ▼             ▼\n           BLOCKED   WAITING    TIMED_WAITING\n              │         │             │\n              └─────────┴─────────────┘\n                         │\n                         ▼\n                     TERMINATED\n```\n\n| State | Cause |\n|---|---|\n| NEW | `new Thread()` — not started |\n| RUNNABLE | `start()` called — eligible to run, may be waiting for CPU |\n| BLOCKED | Waiting to acquire a `synchronized` lock held by another thread |\n| WAITING | `wait()`, `join()`, `LockSupport.park()` — indefinite wait |\n| TIMED_WAITING | `sleep(ms)`, `wait(ms)`, `tryLock(timeout)`, `join(ms)` |\n| TERMINATED | `run()` completed or exception thrown |\n\n**Key distinction:** BLOCKED = waiting for a lock. WAITING = waiting for a notification/join."
        },
        {
          "title": "Creating Threads",
          "body": "In practice, you should almost never create raw threads directly. Use the Executor framework (`ExecutorService`, `ThreadPoolExecutor`) or CompletableFuture — they manage thread lifecycle, handle exceptions, and allow proper shutdown. The four methods below exist for historical completeness; method 4 (Executor) is what you use in real code. Java 21's Virtual Threads are the new paradigm for I/O-bound concurrency.\n\n```java\n// 1. Extend Thread (avoid — ties behavior to threading)\nclass MyThread extends Thread {\n    @Override public void run() { doWork(); }\n}\nnew MyThread().start();\n\n// 2. Implement Runnable (preferred for tasks)\nRunnable task = () -> doWork();\nnew Thread(task).start();\n\n// 3. Callable — returns a result, throws checked exceptions\nCallable<Integer> callable = () -> computeResult();\nFutureTask<Integer> future = new FutureTask<>(callable);\nnew Thread(future).start();\nint result = future.get(); // blocks until done\n\n// 4. ExecutorService (best practice in production)\nExecutorService executor = Executors.newFixedThreadPool(4);\nFuture<Integer> f = executor.submit(() -> computeResult());\n```"
        },
        {
          "title": "synchronized & Locks",
          "body": "`synchronized` is the simplest Java locking mechanism — it ensures mutual exclusion (only one thread executes the block at a time) and memory visibility (changes are flushed to main memory and visible to other threads). However, it has limitations: no timeout, no interruption, and always exclusive (even reads block each other). `ReentrantLock` adds these capabilities. `ReadWriteLock` is the right choice when reads vastly outnumber writes — multiple readers can proceed in parallel, only writers are exclusive.\n\n### synchronized\n```java\nclass SafeCounter {\n    private int count = 0;\n\n    public synchronized void increment() { count++; }          // lock on 'this'\n    public synchronized int get() { return count; }\n\n    // Block-level — better for fine-grained control\n    private final Object writeLock = new Object();\n    public void add(int delta) {\n        synchronized (writeLock) { count += delta; }\n    }\n}\n```\n\n**How `count++` fails without sync (race condition):**\n- `count++` compiles to: READ → INCREMENT → WRITE (3 operations, not atomic)\n- Thread A reads count=5, Thread B reads count=5, both write 6 — lost update\n\n### ReentrantLock\n```java\nReentrantLock lock = new ReentrantLock(true); // fair=true: longest-waiting thread gets lock\n\nlock.lock();\ntry {\n    criticalSection();\n} finally {\n    lock.unlock(); // MUST be in finally\n}\n\n// tryLock — avoid indefinite blocking\nif (lock.tryLock(500, TimeUnit.MILLISECONDS)) {\n    try { criticalSection(); }\n    finally { lock.unlock(); }\n} else {\n    handleTimeout();\n}\n```\n\n### ReadWriteLock — concurrent reads, exclusive writes\n```java\nReadWriteLock rwLock = new ReentrantReadWriteLock();\n\n// Multiple threads can read simultaneously\nrwLock.readLock().lock();\ntry { return data.get(key); }\nfinally { rwLock.readLock().unlock(); }\n\n// Only one thread writes, and no reader allowed during write\nrwLock.writeLock().lock();\ntry { data.put(key, value); }\nfinally { rwLock.writeLock().unlock(); }\n```\n\n**`StampedLock` (Java 8+):** even more efficient for read-heavy workloads. Supports optimistic reads (no lock acquisition) + conversion to write lock."
        },
        {
          "title": "Thread Contention",
          "body": "Thread contention is one of the most common causes of performance degradation in multi-threaded Java applications. It happens when threads spend more time *waiting for a lock* than *doing actual work*. The symptom is counterintuitive: adding more threads makes the system *slower* because the increased competition for the shared resource amplifies contention. The key insight for resolution: make critical sections as short as possible, push I/O outside locks, and prefer lock-free data structures (`ConcurrentHashMap`, `AtomicInteger`) over coarse-grained `synchronized` blocks.\n\n**Thread contention** occurs when multiple threads compete for the same shared resource (lock, I/O, CPU), causing threads to **block and wait**, degrading throughput.\n\n**Symptoms:**\n- High lock-wait time in profiler\n- Many threads in BLOCKED state (`jstack <pid>` shows threads blocking on same monitor)\n- Low throughput despite available CPU\n\n**Causes & solutions:**\n\n| Cause | Solution |\n|---|---|\n| Coarse-grained lock (global lock for everything) | Segment locks, `ConcurrentHashMap`, per-key locks |\n| Long critical section (I/O inside lock) | Move I/O outside lock, minimize work inside sync block |\n| Hot singleton / shared cache | `ConcurrentHashMap`, lock striping, atomic operations |\n| DB connection pool exhaustion | Tune pool size, use async/reactive |\n| Thread pool too small | Size pool based on `CPU cores × (1 + wait_time/compute_time)` |\n\n```java\n// Bad: single lock for all operations\nsynchronized(this) {\n    String data = fetchFromDatabase(); // I/O INSIDE LOCK — blocks everyone\n    cache.put(key, data);\n}\n\n// Good: minimize lock scope\nString data = fetchFromDatabase();    // I/O outside lock\nsynchronized(this) {\n    cache.put(key, data);             // only state mutation inside\n}\n\n// Better: use ConcurrentHashMap (no explicit locking needed)\nConcurrentHashMap<String, String> cache = new ConcurrentHashMap<>();\ncache.computeIfAbsent(key, k -> fetchFromDatabase());\n```\n\n**Diagnosis tools:**\n- `jstack <pid>` — thread dump, shows BLOCKED threads and monitor addresses\n- `VisualVM` / `JMC` (Java Mission Control) — lock contention profiling\n- `jcmd <pid> Thread.print` — same as jstack, no tool install needed"
        },
        {
          "title": "Java Memory Model (JMM)",
          "body": "Modern CPUs have per-core caches (L1, L2) and can reorder instructions for performance. This means one thread's writes may not be immediately visible to other threads — a counterintuitive source of bugs that are very hard to reproduce. The JMM defines exactly when writes become visible to other threads via the \"happens-before\" relationship. `volatile` and `synchronized` both establish happens-before guarantees, which is why removing them can introduce subtle visibility bugs that appear only under load.\n\nJMM defines rules for how threads interact with memory. Without it: CPU caches, instruction reordering → visibility bugs.\n\n**Happens-Before guarantee:** if action A happens-before action B, then A's results are visible to B.\n\n**Happens-before relationships:**\n- `synchronized`: unlock HB → subsequent lock\n- `volatile`: write HB → subsequent read\n- `Thread.start()` HB → all actions in the started thread\n- `Thread.join()`: all actions in joined thread HB → join returns\n\n```java\n// Visibility problem WITHOUT volatile\nboolean running = true;\n// Thread A:\nwhile (running) { doWork(); } // may loop forever — CPU caches 'running'\n\n// Thread B:\nrunning = false; // write not visible to Thread A's cache\n\n// Fix: volatile ensures write immediately visible across threads\nvolatile boolean running = true;\n```"
        },
        {
          "title": "volatile & Atomic",
          "body": "`volatile` and atomic classes both address visibility — ensuring a thread sees the most recent value written by another thread — but they solve different problems. `volatile` is appropriate for a simple flag (one writer, many readers) because reads and writes are atomic at the variable level. But `volatile` doesn't help for *compound operations* like `counter++` (read-modify-write), which are three separate operations. For those, use `AtomicInteger`/`AtomicLong` (CAS-based, lock-free) or `LongAdder` (which reduces CAS contention under high load by maintaining per-thread cells).\n\n### volatile\n- Guarantees **visibility** — writes immediately visible to all threads\n- Guarantees **ordering** — no instruction reordering around volatile access\n- Does **NOT** guarantee atomicity for compound operations (`count++` is still 3 ops)\n\n```java\nvolatile boolean shutdown = false; // flag — safe for simple read/write\n```\n\n### AtomicInteger, AtomicLong, AtomicReference\nLock-free, CAS-based (Compare-And-Swap). Atomic compound operations.\n\n```java\nAtomicInteger counter = new AtomicInteger(0);\ncounter.incrementAndGet();                    // atomic ++\ncounter.addAndGet(5);                         // atomic +=\ncounter.compareAndSet(expected, newValue);    // CAS\n\n// AtomicReference for atomic object replacement\nAtomicReference<Config> configRef = new AtomicReference<>(initialConfig);\nConfig oldConfig, newConfig;\ndo {\n    oldConfig = configRef.get();\n    newConfig = computeNewConfig(oldConfig);\n} while (!configRef.compareAndSet(oldConfig, newConfig)); // retry until succeeds\n```\n\n**LongAdder** — better than `AtomicLong` under high contention. Maintains multiple cells, sums on `sum()` call.\n\n```java\nLongAdder hitCounter = new LongAdder();\nhitCounter.increment();           // fast under contention (no CAS retry loops)\nlong total = hitCounter.sum();\n```\n\n**Choice guide:**\n- Simple flag: `volatile`\n- Single counter under moderate load: `AtomicLong`\n- High-contention counter: `LongAdder`\n- Multiple variables must be updated atomically: `synchronized` or `Lock`"
        },
        {
          "title": "CountDownLatch, CyclicBarrier, Semaphore, Phaser",
          "body": "The `java.util.concurrent` package provides synchronization primitives for common coordination patterns. `CountDownLatch` is the simplest — a one-time gate that opens when a count reaches zero. `CyclicBarrier` is similar but reusable and symmetric — all participating threads wait for each other, making it ideal for iterative parallel algorithms (map-reduce phases). `Semaphore` is a concurrency throttle — it limits the number of threads that can access a resource simultaneously (think database connection pool, rate limiter). Knowing which to reach for in which scenario is what separates a senior from a junior.\n\n### CountDownLatch — wait for N events (one-time)\n```java\nCountDownLatch ready = new CountDownLatch(3);\n\n// 3 workers signal they're ready\nexecutor.submit(() -> { initialize(); ready.countDown(); });\nexecutor.submit(() -> { initialize(); ready.countDown(); });\nexecutor.submit(() -> { initialize(); ready.countDown(); });\n\nready.await(10, TimeUnit.SECONDS); // main thread waits\nstartProcessing();\n```\n\n### CyclicBarrier — N threads wait for each other at a checkpoint (reusable)\n```java\nCyclicBarrier barrier = new CyclicBarrier(3, () -> processPhaseResults()); // action when all arrive\n\nRunnable phaseWorker = () -> {\n    for (int phase = 0; phase < 5; phase++) {\n        processPhase(phase);\n        barrier.await(); // wait for all threads to finish this phase\n    }\n};\n```\n\n### Semaphore — control number of concurrent accesses\n```java\nSemaphore semaphore = new Semaphore(10); // max 10 concurrent DB connections\n\nsemaphore.acquire(); // blocks if 10 already acquired\ntry {\n    useResource();\n} finally {\n    semaphore.release(); // always release\n}\n```\n\n### Exchanger — pair of threads exchange objects\n```java\nExchanger<DataBuffer> exchanger = new Exchanger<>();\n// Producer thread:\nDataBuffer filled = produceData();\nDataBuffer empty = exchanger.exchange(filled); // waits for consumer, swaps buffers\n\n// Consumer thread:\nDataBuffer toProcess = exchanger.exchange(new DataBuffer()); // gets filled buffer\n```"
        },
        {
          "title": "Executor Framework & Thread Pools",
          "body": "The Executor framework decouples task submission from execution. Instead of managing thread lifecycle manually, you submit tasks (`Runnable` or `Callable`) to a pool and it handles threading. `ThreadPoolExecutor` is the core implementation — understanding its parameters (core size, max size, queue type) is critical for production tuning. An undersized pool with a bounded queue will reject tasks under load; an oversized pool wastes memory and causes context-switch overhead. For I/O-bound workloads in Java 21+, Virtual Threads eliminate pool sizing concerns entirely.\n\n```java\n// 1. Fixed — N threads. Good for CPU-bound work.\nExecutorService fixed = Executors.newFixedThreadPool(\n    Runtime.getRuntime().availableProcessors()\n);\n\n// 2. Cached — grows/shrinks as needed. Good for I/O-bound, many short tasks.\nExecutorService cached = Executors.newCachedThreadPool();\n\n// 3. Single — guarantees sequential execution of tasks.\nExecutorService single = Executors.newSingleThreadExecutor();\n\n// 4. Scheduled — cron-like, fixed-rate, fixed-delay.\nScheduledExecutorService scheduler = Executors.newScheduledThreadPool(2);\nscheduler.scheduleAtFixedRate(task, 0, 30, TimeUnit.SECONDS);\nscheduler.scheduleWithFixedDelay(task, 0, 30, TimeUnit.SECONDS); // delay after completion\n\n// 5. Virtual Threads (Java 21) — lightweight, thousands per service\nExecutorService vt = Executors.newVirtualThreadPerTaskExecutor();\n```\n\n**Custom thread pool (production):**\n```java\nThreadPoolExecutor executor = new ThreadPoolExecutor(\n    corePoolSize,         // always-alive threads\n    maximumPoolSize,      // max threads when queue full\n    keepAliveTime,        // idle thread TTL\n    TimeUnit.SECONDS,\n    new ArrayBlockingQueue<>(queueCapacity),       // bounded queue\n    new ThreadFactory() { ... },                   // custom thread names\n    new ThreadPoolExecutor.CallerRunsPolicy()       // rejection: caller executes task\n);\n```\n\n**Rejection policies when queue full + max threads reached:**\n- `AbortPolicy` — throws `RejectedExecutionException` (default)\n- `CallerRunsPolicy` — caller thread executes task (natural backpressure)\n- `DiscardPolicy` — silently drops task\n- `DiscardOldestPolicy` — drops oldest queued task, retries\n\n**Proper shutdown:**\n```java\nexecutor.shutdown();                           // no new tasks; finish existing\nif (!executor.awaitTermination(60, SECONDS)) {\n    executor.shutdownNow();                    // interrupt running tasks\n}\n```\n\n**Thread pool sizing:**\n- CPU-bound: `N = number of CPU cores`\n- I/O-bound: `N = CPU cores × (1 + wait_time / compute_time)`\n- Mixed: profile and benchmark"
        },
        {
          "title": "CompletableFuture",
          "body": "`CompletableFuture` is Java's answer to callback-based async programming, offering a fluent API for composing async operations without nested callbacks (\"callback hell\"). It represents a value that will be available in the future, and provides operators to transform it (`thenApply`), chain dependent async operations (`thenCompose` — the flatMap equivalent), combine two independent futures (`thenCombine`), or wait for all/any of a set (`allOf`/`anyOf`). Critical distinction: `thenApply` runs on the completing thread (possibly the common pool); `thenApplyAsync` explicitly schedules on an executor. Always pass an explicit executor in production — don't share the common ForkJoinPool with application I/O.\n\nNon-blocking async composition without writing callbacks or blocking threads.\n\n```java\n// Chain async operations\nCompletableFuture<OrderConfirmation> result = CompletableFuture\n    .supplyAsync(() -> fetchUser(userId), executor)           // async start\n    .thenApplyAsync(user -> createOrder(user, cart), executor) // transform\n    .thenComposeAsync(order -> chargePayment(order), executor) // flat-map (returns CF)\n    .thenApplyAsync(payment -> sendConfirmation(payment))\n    .exceptionally(ex -> {                                     // error handling\n        log.error(\"Order failed\", ex);\n        return OrderConfirmation.failed();\n    });\n\n// Wait for result (blocking — avoid in reactive code)\nOrderConfirmation confirmation = result.get(5, TimeUnit.SECONDS);\n```\n\n```java\n// Combine multiple futures\nCompletableFuture<User> userFuture = fetchUserAsync(id);\nCompletableFuture<List<Order>> ordersFuture = fetchOrdersAsync(id);\nCompletableFuture<Promotions> promoFuture = fetchPromosAsync(id);\n\n// Wait for all, then combine\nCompletableFuture.allOf(userFuture, ordersFuture, promoFuture)\n    .thenApply(v -> buildDashboard(\n        userFuture.join(),\n        ordersFuture.join(),\n        promoFuture.join()\n    ));\n\n// Wait for first to complete\nCompletableFuture.anyOf(primaryFuture, fallbackFuture)\n    .thenAccept(result -> respond(result));\n```\n\n**Key methods:**\n| Method | Description |\n|---|---|\n| `supplyAsync(Supplier)` | Start async task that returns a value |\n| `thenApply(Function)` | Transform result (like `map`) |\n| `thenApplyAsync(Function)` | Transform on different thread |\n| `thenCompose(Function→CF)` | Flat-map (avoid nested CF) |\n| `thenCombine(CF, BiFunction)` | Combine two futures when both complete |\n| `allOf(CF...)` | Wait for all — returns `CF<Void>` |\n| `anyOf(CF...)` | Complete when first finishes |\n| `exceptionally(Function)` | Handle exception, return fallback |\n| `handle(BiFunction)` | Always called: (result, exception) |\n| `whenComplete(BiConsumer)` | Side-effect on complete (no transform) |"
        },
        {
          "title": "Concurrent Collections",
          "body": "Standard Java collections (`ArrayList`, `HashMap`) are not thread-safe — concurrent modification causes `ConcurrentModificationException` or data corruption. `Collections.synchronizedList/Map` wraps them with a single global lock — simple but creates contention. The `java.util.concurrent` package provides purpose-built thread-safe collections that are far more efficient. `ConcurrentHashMap` uses segment-level locking (and CAS in Java 8+) for near-concurrent access. `CopyOnWriteArrayList` creates a fresh copy on every write — ideal when reads vastly outnumber writes (listeners, configuration). `BlockingQueue` is the backbone of producer-consumer patterns.\n\n| Collection | Use case | Key feature |\n|---|---|---|\n| `ConcurrentHashMap` | Concurrent read-heavy map | Segment-level locking; `computeIfAbsent` atomic |\n| `CopyOnWriteArrayList` | Rare writes, frequent reads | Write creates copy; reads never lock |\n| `BlockingQueue` (LinkedBlockingQueue, ArrayBlockingQueue) | Producer-consumer | `put` blocks when full, `take` blocks when empty |\n| `PriorityBlockingQueue` | Priority task processing | Unbounded, ordered by comparator |\n| `ConcurrentSkipListMap` | Sorted concurrent map | O(log n); replaces `Collections.synchronizedSortedMap` |\n| `LinkedTransferQueue` | Handoff pattern | Producer waits until consumer takes item |\n\n```java\n// Producer-Consumer with BlockingQueue\nBlockingQueue<Task> queue = new ArrayBlockingQueue<>(100);\n\n// Producer thread\nqueue.put(newTask); // blocks if queue full\n\n// Consumer thread\nTask task = queue.take(); // blocks if queue empty\nprocess(task);\n\n// ConcurrentHashMap atomic operations\nConcurrentHashMap<String, AtomicInteger> counters = new ConcurrentHashMap<>();\ncounters.computeIfAbsent(\"hits\", k -> new AtomicInteger()).incrementAndGet();\n```"
        },
        {
          "title": "Deadlocks",
          "body": "A deadlock is a permanent standstill where a set of threads are each waiting for a resource held by another in the set — forming a cycle of dependency from which no thread can escape. All four Coffman conditions must hold simultaneously for deadlock to occur; breaking any one of them prevents it. In practice, the most effective prevention strategies are: (1) **consistent lock ordering** — always acquire locks in the same global order to eliminate cycles; (2) **tryLock with timeout** — detect and back off rather than wait forever; (3) **avoid holding locks while calling external code** — third-party code may acquire its own locks.\n\nA deadlock occurs when two or more threads each hold a resource the other needs, and neither can proceed.\n\n**Conditions (all 4 must hold):**\n1. Mutual exclusion — resource is non-sharable\n2. Hold and wait — thread holds resources while waiting for more\n3. No preemption — resources can't be forcibly taken\n4. Circular wait — A waits for B, B waits for A\n\n```java\n// Classic deadlock\nsynchronized(accountA) {\n    synchronized(accountB) { transfer(accountA, accountB); }\n}\n\n// Thread 2 locks in opposite order → deadlock\nsynchronized(accountB) {\n    synchronized(accountA) { transfer(accountB, accountA); }\n}\n```\n\n**Prevention:**\n\n```java\n// 1. Consistent lock ordering — always lock by ID to break circular wait\nprivate void transfer(Account from, Account to, BigDecimal amount) {\n    Account first  = from.getId() < to.getId() ? from : to;\n    Account second = from.getId() < to.getId() ? to : from;\n    synchronized(first) {\n        synchronized(second) {\n            from.debit(amount);\n            to.credit(amount);\n        }\n    }\n}\n\n// 2. tryLock with timeout — detect and recover\nif (lockA.tryLock(100, MILLISECONDS)) {\n    try {\n        if (lockB.tryLock(100, MILLISECONDS)) {\n            try { doWork(); }\n            finally { lockB.unlock(); }\n        }\n    } finally { lockA.unlock(); }\n}\n\n// 3. Lock-free data structures (AtomicReference, CAS) — avoid locks entirely\n```\n\n**Detection:** `jstack <pid>` prints \"Found one Java-level deadlock\" with the full thread dump."
        },
        {
          "title": "Handle 10,000 Requests in a Java Microservice",
          "body": "This is a classic senior interview question that tests your understanding of the C10K problem and modern Java concurrency. The traditional Tomcat thread-per-request model breaks down at scale because OS threads are expensive (~1 MB stack each). Handling 10k concurrent requests with blocking I/O would require 10k threads, consuming 10 GB of RAM just for stacks. The modern answers are: **Virtual Threads** (Java 21, Project Loom) — lightweight JVM-managed threads that block on I/O without tying up an OS thread; **reactive programming** (WebFlux + R2DBC) — event loop with non-blocking I/O; or **horizontal scaling** — stateless service scaled out across multiple instances behind a load balancer.\n\n**The core problem:** traditional thread-per-request model. Each request = 1 OS thread (1-2 MB stack). 10k concurrent = 10-20 GB RAM just for threads + context switching overhead.\n\n### Strategy 1: Non-blocking Reactive (WebFlux + Netty)\n\n```java\n// application.properties\n# Remove spring-boot-starter-web, add spring-boot-starter-webflux\n\n@RestController\npublic class OrderController {\n    @GetMapping(\"/orders/{id}\")\n    public Mono<Order> getOrder(@PathVariable Long id) {\n        return orderRepository.findById(id)    // reactive DB driver (R2DBC)\n            .switchIfEmpty(Mono.error(new NotFoundException(id)))\n            .onErrorResume(ex -> Mono.error(new ServiceException(ex)));\n    }\n\n    @GetMapping(\"/orders\")\n    public Flux<Order> streamOrders() {\n        return orderRepository.findAll()\n            .delayElements(Duration.ofMillis(100)); // streaming response\n    }\n}\n```\nOne event-loop thread handles thousands of requests — no blocking.\n\n### Strategy 2: Virtual Threads — Project Loom (Java 21)\n\n```java\n// application.properties (Spring Boot 3.2+)\nspring.threads.virtual.enabled=true\n\n// Or programmatically:\ntry (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {\n    for (int i = 0; i < 10_000; i++) {\n        exec.submit(() -> handleRequest()); // each on a virtual thread\n    }\n}\n```\nVirtual threads are JVM-managed (~few KB each). When they block on I/O, the carrier OS thread is released to handle another virtual thread. **10k virtual threads is trivial.**\n\n### Strategy 3: Tune Thread Pool + Connection Pool\n\n```yaml\n# application.properties\nserver.tomcat.threads.max=500             # default 200\nserver.tomcat.accept-count=300            # queue for incoming connections\nspring.datasource.hikari.maximum-pool-size=100\nspring.datasource.hikari.minimum-idle=20\nspring.datasource.hikari.connection-timeout=3000\n```\n\n### Strategy 4: Async Processing — Return 202 Immediately\n\n```java\n@PostMapping(\"/orders\")\npublic ResponseEntity<Void> createOrder(@RequestBody OrderRequest req) {\n    String correlationId = UUID.randomUUID().toString();\n    kafkaTemplate.send(\"orders.create\", correlationId, req); // async, non-blocking\n    return ResponseEntity.accepted()\n        .header(\"X-Correlation-Id\", correlationId)\n        .build(); // 202 — client polls or subscribes for result\n}\n```\n\n### Strategy 5: Horizontal Scaling + Load Balancer\n\n```mermaid\nflowchart LR\n    LB[Load Balancer\\nNginx / ALB] --> I1[Instance 1\\n2k RPS]\n    LB --> I2[Instance 2\\n2k RPS]\n    LB --> I3[Instance 3\\n2k RPS]\n    LB --> I4[Instance 4\\n2k RPS]\n    LB --> I5[Instance 5\\n2k RPS]\n```\n10k RPS ÷ 5 instances = 2k each. Stateless app + Redis for sessions.\n\n### Strategy 6: Caching to Reduce Backend Load\n```java\n@Cacheable(value = \"products\", key = \"#id\", unless = \"#result == null\")\npublic Product getProduct(Long id) { return repo.findById(id).orElseThrow(); }\n```\nCache hit = no DB round-trip = can handle 10× more requests.\n\n**Combined approach (production):**  \nVirtual Threads or WebFlux + HikariCP tuning + Redis caching + Horizontal scaling + Async for write-heavy ops."
        },
        {
          "title": "Race Conditions in Distributed Environments",
          "body": "A race condition in a distributed system is harder to prevent than in a single-process system because you can't use `synchronized` or `AtomicInteger` across service boundaries. Multiple instances of the same service, or multiple different services, may concurrently read-modify-write shared state (a database row, a Redis key, an inventory count). The solutions range from **optimistic locking** (`@Version` in JPA — lightweight, retry on conflict) to **pessimistic locking** (`SELECT FOR UPDATE` — strong, higher contention) to **distributed locks** (Redis Redisson — cross-service, but introduces distributed system complexity). Idempotency keys address the related problem of duplicate API calls causing duplicate side effects.\n\n**Race condition:** two processes read, compute, and write shared state concurrently → corrupted result.\n\n```\nProcess A: read balance=1000 → compute 1000-200=800 → write 800\nProcess B: read balance=1000 → compute 1000-300=700 → write 700\nExpected: 500. Actual: 700 (Process A's update lost)\n```\n\n### Solution 1: Optimistic Locking (DB `@Version`)\n```java\n@Entity\npublic class Account {\n    @Id private Long id;\n    @Version private Long version;   // JPA checks on UPDATE: WHERE version=?\n    private BigDecimal balance;\n}\n\n// Service\n@Transactional\npublic void debit(Long accountId, BigDecimal amount) {\n    Account account = repo.findById(accountId).orElseThrow();\n    if (account.getBalance().compareTo(amount) < 0) throw new InsufficientFundsException();\n    account.setBalance(account.getBalance().subtract(amount));\n    repo.save(account); // throws OptimisticLockException if version changed\n}\n\n// With retry\n@Retryable(value = OptimisticLockException.class, maxAttempts = 3, backoff = @Backoff(delay = 50))\npublic void debitWithRetry(Long accountId, BigDecimal amount) { ... }\n```\n\n### Solution 2: Pessimistic Locking (DB `SELECT FOR UPDATE`)\n```java\n@Lock(LockModeType.PESSIMISTIC_WRITE)\n@Query(\"SELECT a FROM Account a WHERE a.id = :id\")\nOptional<Account> findByIdForUpdate(@Param(\"id\") Long id);\n\n// Acquires DB row lock; other transactions block on SELECT FOR UPDATE\n@Transactional\npublic void transfer(Long fromId, Long toId, BigDecimal amount) {\n    Account from = repo.findByIdForUpdate(fromId).orElseThrow(); // locks row\n    Account to   = repo.findByIdForUpdate(toId).orElseThrow();   // locks row\n    from.setBalance(from.getBalance().subtract(amount));\n    to.setBalance(to.getBalance().add(amount));\n}\n```\n\n### Solution 3: Distributed Lock (Redis / Redisson)\n```java\nRLock lock = redissonClient.getLock(\"account:lock:\" + accountId);\nboolean acquired = lock.tryLock(3, 5, TimeUnit.SECONDS); // waitTime=3s, leaseTime=5s\nif (!acquired) throw new ResourceLockedException(accountId);\ntry {\n    Account account = repo.findById(accountId).orElseThrow();\n    account.setBalance(account.getBalance().subtract(amount));\n    repo.save(account);\n} finally {\n    lock.unlock();\n}\n```\n\n**Important:** Use `leaseTime` to auto-expire lock if the process crashes (prevents deadlock).\n\n### Solution 4: Atomic Redis Operations (CAS-like)\n```java\n// Redis DECRBY is atomic — no race condition\nString balanceKey = \"balance:\" + accountId;\nLong newBalance = redisTemplate.opsForValue().decrement(balanceKey, amount.longValue());\nif (newBalance < 0) {\n    redisTemplate.opsForValue().increment(balanceKey, amount.longValue()); // rollback\n    throw new InsufficientFundsException();\n}\n// For complex operations use Lua scripts (executed atomically on Redis)\n```\n\n### Solution 5: Idempotency Key\n```java\n@PostMapping(\"/payments\")\npublic ResponseEntity<PaymentResult> pay(@RequestBody PaymentRequest req,\n                                          @RequestHeader(\"Idempotency-Key\") String key) {\n    // Check if this key was already processed\n    Optional<PaymentResult> existing = idempotencyStore.find(key);\n    if (existing.isPresent()) return ResponseEntity.ok(existing.get()); // return same result\n\n    PaymentResult result = paymentService.process(req);\n    idempotencyStore.save(key, result, Duration.ofHours(24)); // store result\n    return ResponseEntity.ok(result);\n}\n```\n\n### Solution 6: Event Sourcing + Saga\nNo shared mutable state. All state derived from immutable event log. Each service's state only mutated by its own commands. Compensating transactions handle rollback.\n\n**Choice guide:**\n\n| Scenario | Solution |\n|---|---|\n| Low contention, single DB | Optimistic locking (`@Version`) |\n| High contention, single DB | Pessimistic locking (SELECT FOR UPDATE) |\n| Cross-service shared resource | Distributed lock (Redis) |\n| Simple counters / balances | Atomic Redis operations |\n| Duplicate API calls | Idempotency key |\n| Complex distributed flow | Saga + Outbox pattern |"
        },
        {
          "title": "Fork/Join Framework",
          "body": "The Fork/Join framework implements the divide-and-conquer parallel pattern. A large task is recursively split (\"forked\") into smaller subtasks until each piece is small enough to compute sequentially; results are then merged (\"joined\") back up the tree. The key innovation is **work-stealing**: idle threads steal tasks from the queues of busy threads, keeping all processors busy without manual load balancing. Java's Parallel Streams use the common `ForkJoinPool` internally. Avoid it for I/O-bound tasks (it blocks carrier threads, defeating the purpose) and be careful with the shared common pool — task blocking in one application can starve another.\n\nDivide-and-conquer for CPU-intensive tasks. Uses work-stealing to keep all threads busy.\n\n```java\nclass SumTask extends RecursiveTask<Long> {\n    private static final int THRESHOLD = 10_000;\n    private final long[] array;\n    private final int start, end;\n\n    @Override\n    protected Long compute() {\n        if (end - start <= THRESHOLD) {\n            return sequentialSum(array, start, end);\n        }\n        int mid = (start + end) / 2;\n        SumTask left  = new SumTask(array, start, mid);\n        SumTask right = new SumTask(array, mid, end);\n        left.fork();                 // async submit to ForkJoinPool\n        long rightResult = right.compute(); // run right in current thread\n        long leftResult  = left.join();     // wait for left\n        return leftResult + rightResult;\n    }\n}\n\nForkJoinPool pool = ForkJoinPool.commonPool();\nlong total = pool.invoke(new SumTask(bigArray, 0, bigArray.length));\n```\n\n**Parallel Streams** use `ForkJoinPool.commonPool()` internally:\n```java\nlong sum = LongStream.rangeClosed(1, 1_000_000_000L)\n    .parallel()\n    .sum();\n```\nAvoid parallel streams for I/O-bound tasks or when tasks are too short (overhead > gain). Use when: CPU-bound, large data, no shared mutable state."
        }
      ],
      "references": [
        {
          "label": "Java concurrency",
          "url": "https://docs.oracle.com/javase/tutorial/essential/concurrency/"
        },
        {
          "label": "ReentrantLock API",
          "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html"
        },
        {
          "label": "JLS memory model",
          "url": "https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html"
        },
        {
          "label": "JLS chapter 17",
          "url": "https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html"
        },
        {
          "label": "java.util.concurrent",
          "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html"
        },
        {
          "label": "Java concurrency tutorial",
          "url": "https://docs.oracle.com/javase/tutorial/essential/concurrency/deadlock.html"
        },
        {
          "label": "JEP 444",
          "url": "https://openjdk.org/jeps/444"
        },
        {
          "label": "Java performance",
          "url": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Java Multithreading visual model",
          "diagram": "../diagrams/java-concurrency-model.html",
          "nodes": [
            {
              "id": "threads",
              "label": "Application Threads",
              "sublabel": "parallel execution",
              "explanation": "Threads execute tasks independently and interact through shared memory or explicit synchronization.",
              "type": "external"
            },
            {
              "id": "scheduler",
              "label": "JVM Scheduler",
              "sublabel": "virtual + platform threads",
              "explanation": "The JVM maps virtual or platform threads onto available carrier/OS execution resources.",
              "type": "backend"
            },
            {
              "id": "locks",
              "label": "Locks + Monitors",
              "sublabel": "mutual exclusion",
              "explanation": "synchronized and explicit locks create mutual exclusion and happens-before edges.",
              "type": "security"
            },
            {
              "id": "heap",
              "label": "Shared Heap",
              "sublabel": "objects + fields",
              "explanation": "Shared object fields are visible according to Java Memory Model rules.",
              "type": "database"
            },
            {
              "id": "atomics",
              "label": "Atomic Variables",
              "sublabel": "CAS operations",
              "explanation": "Atomic classes use compare-and-set operations for lock-free read-modify-write behavior.",
              "type": "backend"
            },
            {
              "id": "cpu",
              "label": "CPU Cores",
              "sublabel": "parallel hardware",
              "explanation": "Actual parallelism depends on cores, memory ordering, context switches, and contention.",
              "type": "cloud"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "threads",
          "label": "Application Threads",
          "sublabel": "parallel execution",
          "explanation": "Threads execute tasks independently and interact through shared memory or explicit synchronization.",
          "type": "external"
        },
        {
          "id": "scheduler",
          "label": "JVM Scheduler",
          "sublabel": "virtual + platform threads",
          "explanation": "The JVM maps virtual or platform threads onto available carrier/OS execution resources.",
          "type": "backend"
        },
        {
          "id": "locks",
          "label": "Locks + Monitors",
          "sublabel": "mutual exclusion",
          "explanation": "synchronized and explicit locks create mutual exclusion and happens-before edges.",
          "type": "security"
        },
        {
          "id": "heap",
          "label": "Shared Heap",
          "sublabel": "objects + fields",
          "explanation": "Shared object fields are visible according to Java Memory Model rules.",
          "type": "database"
        },
        {
          "id": "atomics",
          "label": "Atomic Variables",
          "sublabel": "CAS operations",
          "explanation": "Atomic classes use compare-and-set operations for lock-free read-modify-write behavior.",
          "type": "backend"
        },
        {
          "id": "cpu",
          "label": "CPU Cores",
          "sublabel": "parallel hardware",
          "explanation": "Actual parallelism depends on cores, memory ordering, context switches, and contention.",
          "type": "cloud"
        }
      ]
    },
    {
      "id": "kotlin-language",
      "title": "Kotlin Language",
      "category": "core",
      "summary": "Null safety, data/sealed classes, coroutines, structured concurrency, and Flow.",
      "sourcePath": "../kotlin-language.md",
      "diagram": "../diagrams/kotlin-coroutines-flow.html",
      "questions": [
        {
          "category": "General",
          "question": "How does Kotlin null safety work?",
          "answer": "Nullable and non-nullable types are distinct, forcing explicit handling at compile time. Safe calls, the Elvis operator, smart casts, and not-null assertions express different safety trade-offs.",
          "references": [
            {
              "label": "Kotlin null safety",
              "url": "https://kotlinlang.org/docs/null-safety.html"
            }
          ],
          "focus": "builder"
        },
        {
          "category": "General",
          "question": "val vs var?",
          "answer": "val is a read-only reference while var is mutable. val does not make the referenced object immutable; it only prevents reassignment of the variable.",
          "references": [
            {
              "label": "Kotlin properties",
              "url": "https://kotlinlang.org/docs/properties.html"
            }
          ],
          "focus": "builder"
        },
        {
          "category": "General",
          "question": "data class vs regular class?",
          "answer": "Data classes generate equals, hashCode, toString, copy, and component functions for data-centric modeling. They are not automatically immutable unless properties are vals and contained data is immutable.",
          "references": [
            {
              "label": "Kotlin data classes",
              "url": "https://kotlinlang.org/docs/data-classes.html"
            }
          ],
          "focus": "builder"
        },
        {
          "category": "General",
          "question": "sealed class vs enum?",
          "answer": "Enums enumerate constant instances; sealed classes represent a closed hierarchy where subclasses can carry different state. Exhaustive when expressions work with both.",
          "references": [
            {
              "label": "Kotlin sealed classes",
              "url": "https://kotlinlang.org/docs/sealed-classes.html"
            }
          ],
          "focus": "builder"
        },
        {
          "category": "General",
          "question": "What problem do coroutines solve?",
          "answer": "Coroutines write asynchronous work in sequential style without tying each operation to a platform thread. Structured concurrency scopes cancellation, error propagation, and lifecycle.",
          "references": [
            {
              "label": "Kotlin coroutines",
              "url": "https://kotlinlang.org/docs/coroutines-overview.html"
            }
          ],
          "focus": "scope"
        },
        {
          "category": "General",
          "question": "launch vs async?",
          "answer": "launch starts a fire-and-forget Job, while async starts work that produces a Deferred result through await. Unawaited async failures can be lost or surface later depending on scope.",
          "references": [
            {
              "label": "Coroutine basics",
              "url": "https://kotlinlang.org/docs/coroutines-basics.html"
            }
          ],
          "focus": "builder"
        },
        {
          "category": "General",
          "question": "What is structured concurrency?",
          "answer": "Child coroutines are bound to a parent scope: cancellation propagates, failures are supervised according to scope semantics, and the scope completes only when children complete.",
          "references": [
            {
              "label": "Structured concurrency",
              "url": "https://kotlinlang.org/docs/coroutines-basics.html#structured-concurrency"
            }
          ],
          "focus": "scope"
        },
        {
          "category": "General",
          "question": "Flow vs suspend function?",
          "answer": "A suspend function returns one result; Flow emits multiple values over time with cold-stream semantics and operators. Use Flow for streams and suspend functions for one-shot async operations.",
          "references": [
            {
              "label": "Kotlin Flow",
              "url": "https://kotlinlang.org/docs/flow.html"
            }
          ],
          "focus": "flow"
        }
      ],
      "sections": [
        {
          "title": "Kotlin vs Java",
          "body": "Kotlin is a statically typed JVM language designed to be a more concise, safe, and expressive alternative to Java. It compiles to JVM bytecode, making it fully interoperable with Java — you can call Java libraries from Kotlin and vice versa with no overhead. Kotlin's key improvements over Java: null safety baked into the type system (eliminates NPEs at compile time), data classes that auto-generate boilerplate, extension functions that add behavior to existing classes without inheritance, and coroutines for lightweight concurrency. For backend development, Kotlin integrates seamlessly with Spring Boot and is the language of choice for Android development.\n\n| Feature | Kotlin | Java |\n|---|---|---|\n| Null safety | Built-in (`?` types) | `Optional` / prone to NPE |\n| Data classes | `data class User(val name: String)` | 50+ lines of boilerplate |\n| Extension functions | Yes | No |\n| Coroutines | Native | `CompletableFuture` / Threads |\n| Smart casts | Automatic after `is` check | Manual cast |\n| Default parameters | Yes | No (overloads needed) |\n| Sealed classes | Yes | `sealed` in Java 17+ |\n| Operator overloading | Yes | No |\n| String templates | `\"Hello $name\"` | `String.format(...)` |\n| Type inference | Strong | Limited |\n\nKotlin compiles to JVM bytecode → 100% Java interoperable. No runtime overhead."
        },
        {
          "title": "Type System & Null Safety",
          "body": "Kotlin's type system distinguishes nullable types (`String?`) from non-null types (`String`) at compile time. Attempting to dereference a nullable reference without a null check is a compile error — not a runtime crash. This eliminates an entire class of `NullPointerException` bugs that plague Java codebases. The three operators `?.` (safe call), `?:` (Elvis/default), and `!!` (non-null assertion — throws NPE if null) give you fine-grained control over null handling. The `!!` operator is a code smell in most contexts — if you find yourself using it, consider whether a design change (returning `Optional` or throwing a specific exception earlier) would be cleaner.\n\n### Nullable Types\n\n```kotlin\nvar name: String  = \"Alice\"   // non-null — compiler-enforced\nvar nick: String? = null      // nullable\n\n// Safe call — returns null if nick is null\nval len: Int? = nick?.length\n\n// Elvis operator — provide default\nval len: Int = nick?.length ?: 0\n\n// Non-null assertion — throws NPE if null (avoid in production)\nval len: Int = nick!!.length\n\n// Smart cast after null check\nif (nick != null) {\n    println(nick.length)  // nick is String here, not String?\n}\n\n// let — execute block only if non-null\nnick?.let { println(\"Nick is $it\") }\n```\n\n### val vs var\n\n```kotlin\nval name = \"Alice\"         // immutable reference (like Java final)\nvar count = 0; count = 1   // mutable reference\n\n// val ≠ immutable object — list contents can change\nval list = mutableListOf(1, 2, 3)\nlist.add(4)  // OK — list reference unchanged\n\n// Prefer val; use var only when reassignment is necessary\n```\n\n### Type Inference\n\n```kotlin\nval name = \"John\"        // String\nval age = 25             // Int\nval price = 19.99        // Double\nval active = true        // Boolean\n\nfun add(a: Int, b: Int) = a + b  // return type inferred: Int\n\n// Explicit type needed for ambiguity\nval number: Long = 42    // without ': Long', would be Int\n```\n\n### Nothing Type\n\n```kotlin\n// Nothing — function never returns normally (throws or infinite loop)\nfun fail(msg: String): Nothing = throw IllegalStateException(msg)\n\n// Useful in when exhaustive:\nval x: String = when (status) {\n    Status.OK -> \"fine\"\n    Status.ERR -> fail(\"error\")  // compiler knows this branch never returns\n}\n```"
        },
        {
          "title": "Classes & Objects",
          "body": "Kotlin's class system reduces boilerplate dramatically while adding powerful features. **Data classes** auto-generate `equals`, `hashCode`, `toString`, and `copy` — replacing 50+ lines of Java boilerplate with one line. **Sealed classes** define closed type hierarchies where all subclasses are known at compile time, enabling exhaustive `when` expressions without a default branch (the compiler enforces completeness). **Object declarations** create thread-safe singletons with no boilerplate. **Companion objects** provide static-like behavior while still having access to class internals. Classes are `final` by default in Kotlin — you must explicitly mark them `open` to allow subclassing (a better default than Java's implicit extensibility).\n\n### Data Classes\n\nCompiler generates: `equals`, `hashCode`, `toString`, `copy`, `componentN` functions.\n\n```kotlin\ndata class User(\n    val id: Long,\n    val name: String,\n    val email: String\n)\n\nval u1 = User(1, \"Alice\", \"alice@example.com\")\nval u2 = u1.copy(name = \"Bob\")      // copy with changes\nval (id, name, email) = u1          // destructuring\n```\n\n### Sealed Classes\n\nRestricted class hierarchy — all subclasses known at compile time. Enables exhaustive `when`.\n\n```kotlin\nsealed class Result<out T> {\n    data class Success<T>(val data: T) : Result<T>()\n    data class Error(val message: String, val cause: Throwable? = null) : Result<Nothing>()\n    object Loading : Result<Nothing>()\n}\n\nfun handle(result: Result<User>) = when (result) {\n    is Result.Success -> render(result.data)\n    is Result.Error   -> showError(result.message)\n    Result.Loading    -> showSpinner()\n    // no else needed — sealed class is exhaustive\n}\n```\n\n### Object & Companion Object\n\n```kotlin\n// Singleton (thread-safe by language spec)\nobject EventBus {\n    private val listeners = mutableListOf<EventListener>()\n    fun register(l: EventListener) { listeners.add(l) }\n    fun post(event: Any) { listeners.forEach { it.onEvent(event) } }\n}\n\n// Companion object — static-like members\nclass User(val name: String) {\n    companion object {\n        const val MAX_NAME_LENGTH = 50\n        fun create(name: String): User {\n            require(name.length <= MAX_NAME_LENGTH)\n            return User(name)\n        }\n    }\n}\nval user = User.create(\"Alice\")\n```\n\n### Inheritance & Interfaces\n\n```kotlin\n// Classes are final by default — must be open to extend\nopen class Animal(val name: String) {\n    open fun sound() = \"...\"\n}\n\nclass Dog(name: String) : Animal(name) {\n    override fun sound() = \"Woof\"\n}\n\n// Interface with default implementation\ninterface Describable {\n    val description: String\n    fun describe() = \"I am: $description\"  // default implementation\n}\n\n// Multiple interface implementation (no diamond problem — explicit override required on conflict)\ninterface A { fun foo() = \"A\" }\ninterface B { fun foo() = \"B\" }\nclass C : A, B {\n    override fun foo() = super<A>.foo()  // must resolve conflict explicitly\n}\n```\n\n### Enum Classes\n\n```kotlin\nenum class Status(val code: Int) {\n    PENDING(0), ACTIVE(1), INACTIVE(2);\n\n    fun isActive() = this == ACTIVE\n}\n\nval s = Status.ACTIVE\nprintln(s.code)         // 1\nprintln(s.isActive())   // true\nprintln(Status.values()) // [PENDING, ACTIVE, INACTIVE]\nprintln(Status.valueOf(\"PENDING\")) // PENDING\n```\n\n### Delegation\n\n```kotlin\n// Class delegation — implement interface by delegating to another object\ninterface Logger { fun log(msg: String) }\nclass ConsoleLogger : Logger { override fun log(msg: String) = println(msg) }\n\nclass Service(logger: Logger) : Logger by logger {\n    fun doWork() { log(\"Working...\") } // delegates to injected logger\n}\n\n// Property delegation — lazy, observable, map\nval config: Config by lazy { loadConfig() }   // initialized on first access\n\nvar name: String by Delegates.observable(\"initial\") { _, old, new ->\n    println(\"Changed from $old to $new\")\n}\n```"
        },
        {
          "title": "Functions & Lambdas",
          "body": "Kotlin treats functions as first-class citizens — they can be stored in variables, passed as arguments, and returned from other functions. **Extension functions** let you add methods to existing classes (even Java classes like `String` or `List`) without modifying them or using inheritance — enabling fluent, expressive APIs. **Default parameters** eliminate the need for multiple overloaded methods. **Named arguments** make call sites self-documenting. **Inline functions** eliminate the lambda object allocation overhead by copying the function body to the call site — critical for performance-sensitive higher-order functions. **Tail recursion** (`tailrec`) lets the compiler optimize recursive functions into iterative loops.\n\n### Function Flavors\n\n```kotlin\n// Regular\nfun greet(name: String): String = \"Hello, $name\"\n\n// Default parameters\nfun connect(host: String = \"localhost\", port: Int = 5432) { ... }\nconnect()                      // both defaults\nconnect(port = 8080)           // named parameter — skip host\n\n// Extension function\nfun String.wordCount(): Int = split(\" \").size\n\"hello world\".wordCount()      // 2\n\n// Infix function\ninfix fun Int.times(str: String) = str.repeat(this)\nval result = 3 times \"ha\"      // \"hahaha\"\n\n// Vararg\nfun sum(vararg nums: Int) = nums.sum()\nsum(1, 2, 3, 4)\n```\n\n### Higher-Order Functions & Lambdas\n\n```kotlin\n// Higher-order: takes or returns a function\nfun <T> List<T>.filter(predicate: (T) -> Boolean): List<T> { ... }\n\nval evens = listOf(1, 2, 3, 4).filter { it % 2 == 0 }\n\n// Lambda syntax\nval multiply: (Int, Int) -> Int = { a, b -> a * b }\nval double: (Int) -> Int = { it * 2 }  // 'it' for single-param lambdas\n\n// Function reference\nval nums = listOf(\"1\", \"2\", \"3\")\nval ints = nums.map(String::toInt)\n```\n\n### Inline Functions\n\nInline copies the function body + lambda at call site — eliminates lambda object allocation. Useful for performance-sensitive higher-order functions.\n\n```kotlin\ninline fun <T> measure(block: () -> T): Pair<T, Long> {\n    val start = System.currentTimeMillis()\n    val result = block()\n    return result to System.currentTimeMillis() - start\n}\n\nval (result, ms) = measure { heavyComputation() }\n// No lambda object created — block is inlined\n```\n\n### Tail Recursion\n\n```kotlin\n// tailrec: compiler converts to iterative loop (no stack overflow)\ntailrec fun factorial(n: Long, acc: Long = 1): Long =\n    if (n <= 1) acc else factorial(n - 1, n * acc)\n```"
        },
        {
          "title": "Scope Functions",
          "body": "Scope functions (`let`, `run`, `apply`, `also`, `with`) are Kotlin's way of executing a block of code in the context of an object. They differ along two axes: *how you refer to the object inside the block* (`it` vs `this`) and *what they return* (the lambda result vs the receiver object). Getting them right makes code more readable and idiomatic; getting them wrong adds confusion. The practical rules: use `apply` to configure/build an object (returns the object); use `let` for null-safe operations and transformations (returns the result); use `also` for side effects that don't change the chain (logging, auditing); use `run` when you need both `this` as the receiver AND want to return a result.\n\n| Function | Receiver | Returns | Use Case |\n|---|---|---|---|\n| `let` | `it` | Lambda result | Null-safe block, transform |\n| `run` | `this` | Lambda result | Initialize + compute result |\n| `apply` | `this` | Receiver | Configure object |\n| `also` | `it` | Receiver | Side effects (logging) |\n| `with` | `this` | Lambda result | Multiple operations on object |\n\n```kotlin\n// let — null-safe + transform\nval upper = name?.let { it.trim().uppercase() } ?: \"UNKNOWN\"\n\n// apply — builder style configuration\nval request = HttpRequest().apply {\n    method = \"POST\"\n    url = \"https://api.example.com\"\n    body = json\n}\n\n// also — side effects without breaking chain\nval user = createUser(dto)\n    .also { log.info(\"Created user: ${it.id}\") }\n    .also { auditService.record(it) }\n\n// run — compute result using 'this'\nval result = transaction.run {\n    if (amount > balance) throw InsufficientFundsException()\n    balance - amount\n}\n\n// with — multiple calls on same object\nwith(printer) {\n    setFont(\"Arial\")\n    setSize(12)\n    print(document)\n}\n```"
        },
        {
          "title": "Collections & Sequences",
          "body": "Kotlin's standard library provides a rich collection of functional operators on top of Java's collection types. The key design choice: Kotlin separates **read-only views** (`List`, `Set`, `Map`) from **mutable collections** (`MutableList`, `MutableMap`). This makes intent explicit — a function returning `List<T>` signals that callers shouldn't mutate it. **Sequences** are the lazy counterpart to collections: each element passes through the entire pipeline before the next element begins, avoiding intermediate lists. Use sequences when chaining multiple operations on large collections (10k+ elements) to avoid creating multiple intermediate copies in memory.\n\n### Immutable vs Mutable\n\n```kotlin\n// Immutable (read-only views)\nval list = listOf(1, 2, 3)\nval set  = setOf(\"a\", \"b\")\nval map  = mapOf(\"key\" to \"value\")\n\n// Mutable\nval mList = mutableListOf(1, 2, 3); mList.add(4)\nval mMap  = mutableMapOf(\"a\" to 1); mMap[\"b\"] = 2\n```\n\n### Collection Operations\n\n```kotlin\nval orders = listOf(Order(1, 100.0, \"PAID\"), Order(2, 50.0, \"PENDING\"))\n\n// filter, map, flatMap\nval paid = orders.filter { it.status == \"PAID\" }\nval totals = orders.map { it.total }\nval items = orders.flatMap { it.items }       // flatten nested lists\n\n// groupBy, associate\nval byStatus = orders.groupBy { it.status }  // Map<String, List<Order>>\nval byId = orders.associateBy { it.id }      // Map<Int, Order>\n\n// reduce, fold\nval sum = totals.reduce { acc, v -> acc + v }\nval sumWithDefault = totals.fold(0.0) { acc, v -> acc + v }\n\n// find, first, any, all, none\nval first = orders.first { it.total > 75.0 }\nval exists = orders.any { it.status == \"REFUNDED\" }  // false\n\n// sorted, sortedBy\nval sorted = orders.sortedByDescending { it.total }\n\n// partition — split into two lists\nval (paid2, notPaid) = orders.partition { it.status == \"PAID\" }\n\n// zip\nval names = listOf(\"Alice\", \"Bob\")\nval scores = listOf(90, 85)\nval paired = names.zip(scores)  // [(Alice, 90), (Bob, 85)]\n```\n\n### Sequences (Lazy Evaluation)\n\n```kotlin\n// Collections: eager — each operation creates a new list\n// Sequences: lazy — operations chained, one pass through data\n\nval result = (1..1_000_000)\n    .asSequence()              // convert to lazy sequence\n    .filter { it % 2 == 0 }   // not evaluated yet\n    .map { it * it }           // not evaluated yet\n    .take(10)                  // not evaluated yet\n    .toList()                  // terminal op — evaluate everything in ONE pass\n\n// Use sequences for:\n// - Large or infinite collections\n// - Multiple chained operations (avoids intermediate lists)\n// - generateSequence for infinite sequences\nval fibs = generateSequence(Pair(0L, 1L)) { (a, b) -> Pair(b, a + b) }\n    .map { it.first }\n    .take(10)\n    .toList()  // [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]\n```"
        },
        {
          "title": "Coroutines",
          "body": "Coroutines are Kotlin's solution to asynchronous programming — lightweight cooperative threads managed by the Kotlin runtime rather than the OS. A `suspend` function can pause its execution (suspending the coroutine) and release the underlying thread to do other work, resuming later when the result is ready. This makes it possible to write sequential-looking code that is actually non-blocking. The key shift from thread-based concurrency: you think in terms of *coroutines* (thousands of them) sharing a small thread pool, rather than threads (expensive). **Structured concurrency** ensures no coroutine leaks: child coroutines are always linked to a parent scope, and cancellation propagates down the hierarchy.\n\n### Why Coroutines?\n\n- **Threads:** expensive (~1MB stack each), OS-managed, blocking I/O wastes resources\n- **Coroutines:** lightweight (few KB), user-space, suspend without blocking threads\n- 1 million coroutines on a few threads — not possible with threads\n\n### Core Concepts\n\n```kotlin\n// suspend function — can pause without blocking thread\nsuspend fun fetchUser(id: Long): User = withContext(Dispatchers.IO) {\n    userRepository.findById(id)  // IO runs on IO thread pool\n}\n\n// launch — fire and forget\nval job: Job = scope.launch {\n    val user = fetchUser(42)\n    updateUI(user)  // runs on caller's context\n}\n\n// async — returns a Deferred (future-like)\nval deferred: Deferred<User> = scope.async { fetchUser(42) }\nval user = deferred.await()  // suspend until result ready\n\n// Parallel execution\nval userDeferred    = async { fetchUser(id) }\nval ordersDeferred  = async { fetchOrders(id) }\nval (user, orders) = Pair(userDeferred.await(), ordersDeferred.await())\n// Both run concurrently — not sequentially\n```\n\n### Dispatchers\n\n| Dispatcher | Thread Pool | Use For |\n|---|---|---|\n| `Dispatchers.Main` | Main thread (Android/UI) | UI updates |\n| `Dispatchers.IO` | Shared IO pool (64 threads) | DB, network, file I/O |\n| `Dispatchers.Default` | CPU core count threads | CPU-intensive, computation |\n| `Dispatchers.Unconfined` | Caller's thread | Testing, rarely production |\n\n```kotlin\n// withContext — switch dispatcher without new coroutine\nsuspend fun getUser(id: Long): User = withContext(Dispatchers.IO) {\n    db.query(\"SELECT * FROM users WHERE id = ?\", id)\n}\n```\n\n### Coroutine Scopes\n\n```kotlin\n// CoroutineScope — defines lifecycle of coroutines\nclass OrderService(private val repo: OrderRepository) {\n    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)\n\n    fun processOrdersAsync() {\n        scope.launch { /* runs in background */ }\n    }\n\n    fun shutdown() { scope.cancel() }  // cancels all child coroutines\n}\n\n// structured concurrency: parent waits for all children\ncoroutineScope {              // suspends until all children complete\n    launch { task1() }\n    launch { task2() }\n}  // both tasks finished here\n```\n\n### Exception Handling\n\n```kotlin\n// launch: uncaught exception → CoroutineExceptionHandler (or crashes)\nval handler = CoroutineExceptionHandler { _, e -> log.error(\"Error\", e) }\nscope.launch(handler) { risky() }\n\n// async: exception stored in Deferred, thrown on .await()\nval result = scope.async { risky() }\ntry { result.await() } catch (e: Exception) { handle(e) }\n\n// SupervisorJob: child failure doesn't cancel siblings\nval supervisor = SupervisorJob()\nval scope = CoroutineScope(supervisor)\nscope.launch { failImmediately() }  // other coroutines keep running\nscope.launch { keepGoing() }\n\n// try-catch in coroutine body (most common)\nscope.launch {\n    try { riskyOperation() }\n    catch (e: IOException) { handleIO(e) }\n    finally { cleanup() }  // always runs, even on cancellation\n}\n```\n\n### Cancellation\n\n```kotlin\nval job = scope.launch {\n    repeat(1000) { i ->\n        ensureActive()           // throws CancellationException if cancelled\n        delay(100)               // suspend points check for cancellation automatically\n        println(\"Working $i\")\n    }\n}\n\njob.cancel()                    // cooperative cancellation\njob.join()                      // wait for cancellation to complete\n\n// withTimeout\nwithTimeout(5000) {             // throws TimeoutCancellationException after 5s\n    fetchLargeData()\n}\nval result = withTimeoutOrNull(5000) { fetchLargeData() }  // returns null on timeout\n```"
        },
        {
          "title": "Kotlin Flow",
          "body": "Kotlin Flow is the coroutine-native solution for reactive streams — a type-safe, backpressure-aware, asynchronous sequence of values. **Cold flows** (`flow { }`) don't execute until a terminal operator (`collect`) is called — each collector gets its own independent execution. **Hot flows** (`StateFlow`, `SharedFlow`) are always active regardless of collectors, making them suitable for sharing state across multiple subscribers. The distinction matters: cold flow is like a function (execute on demand), hot flow is like a broadcast radio (always transmitting, tune in when ready). Flow integrates naturally with coroutines and supports all standard operators (`map`, `filter`, `flatMapMerge`, `catch`, `onEach`).\n\nFlow is a cold, asynchronous stream of values — like a suspend version of Sequence.\n\n### Cold Flow\n\n```kotlin\n// Cold: doesn't produce values until collected\nfun orderStream(customerId: Long): Flow<Order> = flow {\n    var page = 0\n    while (true) {\n        val orders = orderRepo.findPage(customerId, page++)\n        if (orders.isEmpty()) break\n        orders.forEach { emit(it) }  // emit one at a time\n    }\n}\n\n// Collection (terminal operation — starts execution)\norderStream(42L)\n    .filter { it.status == \"PAID\" }\n    .map { it.total }\n    .onEach { log.info(\"Processing $it\") }\n    .collect { total -> sum += total }\n\n// flowOn — change dispatcher for upstream\nflow { emit(db.query()) }\n    .flowOn(Dispatchers.IO)       // db query runs on IO dispatcher\n    .collect { processOnDefault(it) }\n```\n\n### Hot Flows (StateFlow, SharedFlow)\n\n```kotlin\n// StateFlow — always has a value, emits to all current collectors\nclass ViewModel {\n    private val _uiState = MutableStateFlow<UiState>(UiState.Loading)\n    val uiState: StateFlow<UiState> = _uiState.asStateFlow()\n\n    fun loadData() {\n        scope.launch {\n            _uiState.value = UiState.Loading\n            try {\n                _uiState.value = UiState.Success(repo.load())\n            } catch (e: Exception) {\n                _uiState.value = UiState.Error(e.message)\n            }\n        }\n    }\n}\n\n// SharedFlow — events (no initial value, configurable replay)\nval events = MutableSharedFlow<Event>(replay = 0)  // 0 = no replay for late subscribers\nevents.emit(Event.UserLoggedIn)\nevents.collect { event -> handleEvent(event) }\n```\n\n### Flow Operators\n\n```kotlin\n// Transform\nflow.map { transform(it) }\nflow.filter { condition(it) }\nflow.flatMapConcat { innerFlow(it) }   // sequential\nflow.flatMapMerge { innerFlow(it) }    // concurrent\n\n// Error handling\nflow.catch { e -> emit(defaultValue) }\nflow.retry(3) { e -> e is IOException }\n\n// Backpressure\nflow.buffer(capacity = 64)      // buffer emissions\nflow.conflate()                 // drop intermediate, keep latest (like Rx throttle)\nflow.collectLatest { slow() }   // cancel previous collection on new emission\n\n// Combine multiple flows\ncombine(flow1, flow2) { a, b -> a + b }.collect { ... }\n```"
        },
        {
          "title": "Generics & Advanced Types",
          "body": "Kotlin's generics system adds **declaration-site variance** — a significant improvement over Java's use-site variance (`? extends` / `? super`). In Kotlin, you declare variance at the class definition: `out T` means the class only *produces* T (covariant, like `List<T>`); `in T` means it only *consumes* T (contravariant, like `Comparator<T>`). The `reified` keyword (only in `inline` functions) allows accessing the actual type at runtime — eliminating the need for `Class<T>` parameters in many generics-based APIs. **Type aliases** improve readability without runtime overhead. **Value classes** wrap a primitive with a domain-specific type, catching errors at compile time with zero runtime cost.\n\n### Generics: in/out (Variance)\n\n```kotlin\n// out (covariant) — can only produce T (return), like Java ? extends T\nclass Producer<out T>(private val value: T) {\n    fun get(): T = value\n}\nval producer: Producer<Number> = Producer<Int>(42)  // OK — Int is a Number\n\n// in (contravariant) — can only consume T (parameter), like Java ? super T\nclass Consumer<in T> {\n    fun consume(value: T) { println(value) }\n}\nval consumer: Consumer<Int> = Consumer<Number>()   // OK — Number consumer handles Int\n\n// Reified type parameters (inline functions)\ninline fun <reified T> parseJson(json: String): T = objectMapper.readValue(json, T::class.java)\nval user: User = parseJson<User>(jsonString)  // T::class available at runtime\n```\n\n### Type Aliases\n\n```kotlin\ntypealias EventHandler = (Event) -> Unit\ntypealias UserId = Long\ntypealias OrderMap = Map<UserId, List<Order>>\n\nfun registerHandler(handler: EventHandler) { ... }\n```\n\n### Destructuring\n\n```kotlin\ndata class Point(val x: Int, val y: Int)\nval (x, y) = Point(3, 4)\n\n// In lambda\nlistOf(Pair(\"Alice\", 90), Pair(\"Bob\", 85))\n    .forEach { (name, score) -> println(\"$name: $score\") }\n\n// Map entries\nfor ((key, value) in map) { ... }\n```\n\n### Value Classes (Inline Classes)\n\n```kotlin\n// Wraps a value with type safety — no runtime overhead (inlined by compiler)\n@JvmInline value class UserId(val value: Long)\n@JvmInline value class Email(val value: String) {\n    init { require(value.contains(\"@\")) }\n}\n\nfun getUser(id: UserId): User = ...\n\n// Compile-time safety: can't pass a raw Long where UserId is expected\ngetUser(UserId(42))  // ✅\ngetUser(42)          // ❌ compile error\n```"
        },
        {
          "title": "Java Interoperability",
          "body": "One of Kotlin's strongest selling points is seamless Java interoperability — you can use any Java library, framework, or codebase from Kotlin with no wrappers or bridges. The interoperability goes both ways: Kotlin code is callable from Java, though some Kotlin features (companion objects, default parameters, top-level functions) require specific annotations (`@JvmStatic`, `@JvmOverloads`, `@JvmField`) to expose a Java-friendly API. The trickiest interop issue is **platform types**: Java doesn't have nullable types, so Kotlin treats Java references as `T!` (unknown nullability) — you must handle potential nulls defensively.\n\n### Calling Java from Kotlin\n\n```kotlin\n// Java collections work transparently\nval javaList: java.util.ArrayList<String> = ArrayList()\njavaList.add(\"Kotlin\")\n\n// Kotlin views Java's T as platform type T! (nullable or non-null — unknown)\nval javaString: String! = javaLib.getValue()  // ! = platform type — be careful\nval safe: String = javaLib.getValue() ?: \"\"   // handle potential null\n```\n\n### Calling Kotlin from Java\n\n```kotlin\n// @JvmStatic — companion function callable as Java static\nclass Config {\n    companion object {\n        @JvmStatic fun create(): Config = Config()  // Java: Config.create()\n        fun without(): Config = Config()             // Java: Config.Companion.without()\n    }\n}\n\n// @JvmOverloads — generate Java overloads for default parameters\n@JvmOverloads\nfun connect(host: String = \"localhost\", port: Int = 5432) { }\n// Generates: connect(), connect(host), connect(host, port) for Java callers\n\n// @JvmField — expose Kotlin property as Java field (no getter/setter)\n@JvmField val MAX_SIZE = 100\n\n// Top-level functions → static methods in ClassName.kt → ClassNameKt class\n// fun greet() in Greetings.kt → GreetingsKt.greet() in Java\n@file:JvmName(\"Greetings\")  // rename generated class\n```\n\n### Kotlin + Java Collections\n\n```kotlin\n// Kotlin's List<String> compiles to java.util.List<String>\n// MutableList<String> is java.util.List with add/remove exposed\n\n// Convert between\nval javaList: java.util.List<String> = kotlinList.toMutableList()\nval kotlinList: List<String> = javaList.toList()\n\n// Java Streams in Kotlin (works, but Kotlin collections are more idiomatic)\nval stream: java.util.stream.Stream<String> = list.stream()\nval result = stream.filter { it.startsWith(\"A\") }.collect(toList())\n// Prefer: list.filter { it.startsWith(\"A\") }\n```"
        },
        {
          "title": "Testing in Kotlin",
          "body": "Kotlin's testing story is excellent. **MockK** is the Kotlin-native mocking library — it understands Kotlin idioms like data classes, extension functions, and suspend functions that Mockito struggles with. The backtick test name syntax (`fun \\`create order returns saved order\\`()`) makes test names self-documenting English sentences. **`runTest`** from `kotlinx-coroutines-test` provides a controlled time environment for coroutine tests — `advanceUntilIdle()` fast-forwards time so you don't wait for real delays. **`coEvery`/`coVerify`** are the MockK equivalents of `every`/`verify` for suspend functions.\n\n### JUnit 5 + Kotlin\n\n```kotlin\nclass OrderServiceTest {\n    private val repo = mockk<OrderRepository>()\n    private val service = OrderService(repo)\n\n    @Test\n    fun `create order returns saved order`() {  // backtick names!\n        val order = Order(customerId = 1L, total = 100.0)\n        every { repo.save(any()) } returns order.copy(id = 42L)\n\n        val result = service.createOrder(order)\n\n        assertThat(result.id).isEqualTo(42L)\n        verify { repo.save(order) }\n    }\n\n    @Test\n    fun `create order with zero total throws exception`() {\n        val order = Order(customerId = 1L, total = 0.0)\n        assertThrows<IllegalArgumentException> { service.createOrder(order) }\n    }\n}\n```\n\n### MockK (Kotlin-native mocking)\n\n```kotlin\n// mockk — regular mock\nval repo = mockk<OrderRepository>()\nevery { repo.findById(1L) } returns Order(1L, \"PAID\")\nevery { repo.findById(99L) } throws NotFoundException()\n\n// relaxed mock — returns default values without stubbing\nval repo = mockk<OrderRepository>(relaxed = true)\n\n// verify\nverify(exactly = 1) { repo.save(any()) }\nverify(atLeast = 1) { repo.findByStatus(\"PAID\") }\nconfirmVerified(repo)\n\n// coEvery / coVerify for suspend functions\ncoEvery { suspendingRepo.findById(any()) } returns mockUser\ncoVerify { suspendingRepo.findById(42L) }\n```\n\n### Coroutine Testing\n\n```kotlin\nclass FlowTest {\n    @Test\n    fun `flow emits expected values`() = runTest {\n        val flow = flowOf(1, 2, 3)\n        val result = flow.toList()\n        assertThat(result).containsExactly(1, 2, 3)\n    }\n\n    @Test\n    fun `stateflow reflects updates`() = runTest {\n        val viewModel = MyViewModel()\n        viewModel.load()\n        advanceUntilIdle()  // run all pending coroutines\n        assertThat(viewModel.uiState.value).isInstanceOf(UiState.Success::class.java)\n    }\n}\n```"
        },
        {
          "title": "Best Practices",
          "body": "These Kotlin best practices distill the key idioms that distinguish experienced Kotlin developers from Java developers writing Kotlin syntax. The core theme is *leveraging the type system* to catch mistakes at compile time rather than runtime: `val` over `var` (immutability prevents state mutation bugs), sealed classes over nullable returns (forces callers to handle error cases), and value classes over raw primitives (prevents passing the wrong ID type). Extension functions keep utilities close to the type they operate on without inheritance. These patterns not only write cleaner code — they communicate your Kotlin fluency clearly in a senior interview.\n\n### Prefer Immutability\n\n```kotlin\n// Use val, listOf, mapOf, data class for predictable code\ndata class Config(val host: String, val port: Int)\nval defaults = Config(\"localhost\", 5432)\nval prod = defaults.copy(host = \"prod.db\")  // doesn't mutate defaults\n```\n\n### Use Sealed Classes for Exhaustive Handling\n\n```kotlin\n// Sealed Result > nullable / exceptions for expected failure cases\nsealed class Result<out T> {\n    data class Success<T>(val data: T) : Result<T>()\n    data class Failure(val error: Throwable) : Result<Nothing>()\n}\n\n// Caller forced to handle both cases\nwhen (result) {\n    is Result.Success -> process(result.data)\n    is Result.Failure -> logError(result.error)\n}\n```\n\n### Prefer Extension Functions Over Utility Classes\n\n```kotlin\n// BAD: StringUtils.isValidEmail(email)\n// GOOD:\nfun String.isValidEmail(): Boolean = contains(\"@\") && contains(\".\")\n\"user@example.com\".isValidEmail()\n```\n\n### Safe Null Handling Patterns\n\n```kotlin\n// Avoid !! — use safe call + Elvis or let\nval length = str?.length ?: 0              // default\nval result = str?.let { process(it) }      // conditional execution\nval user = users.find { it.id == id }\n    ?: throw NotFoundException(\"User $id not found\")  // fail fast with message\n```\n\n### Coroutine Best Practices\n\n```kotlin\n// Always use structured concurrency — don't use GlobalScope in production\nclass MyService(private val scope: CoroutineScope) {  // inject scope\n    fun start() = scope.launch { ... }\n}\n\n// Inject dispatchers for testability\nclass Repository(private val dispatcher: CoroutineDispatcher = Dispatchers.IO) {\n    suspend fun load() = withContext(dispatcher) { db.query() }\n}\n// Test with: Repository(dispatcher = UnconfinedTestDispatcher())\n\n// Use suspend functions instead of returning Deferred directly\nsuspend fun getUser(id: Long): User = ...   // ✅ caller controls concurrency\nfun getUser(id: Long): Deferred<User> = ... // ❌ forces async on caller\n```\n\n### Kotlin Idioms Quick Reference\n\n```kotlin\n// Create range\n(1..10).forEach { print(it) }\n(1 until 10)    // excludes 10\n(10 downTo 1 step 2).toList()  // [10, 8, 6, 4, 2]\n\n// Check type + smart cast\nif (obj is String) println(obj.uppercase())  // obj is String here\n\n// String templates\nval msg = \"User ${user.name} has ${orders.size} order(s)\"\n\n// Multiple assignment (destructuring)\nval (first, second) = list\n\n// Swap without temp variable\nvar a = 1; var b = 2\na = b.also { b = a }\n\n// Execute if not null\nuser?.let { sendEmail(it.email) }\n\n// Inline condition\nval abs = if (n >= 0) n else -n\n\n// run a block and get result\nval processed = run {\n    val x = compute()\n    transform(x)\n}\n```"
        }
      ],
      "references": [
        {
          "label": "Kotlin null safety",
          "url": "https://kotlinlang.org/docs/null-safety.html"
        },
        {
          "label": "Kotlin properties",
          "url": "https://kotlinlang.org/docs/properties.html"
        },
        {
          "label": "Kotlin data classes",
          "url": "https://kotlinlang.org/docs/data-classes.html"
        },
        {
          "label": "Kotlin sealed classes",
          "url": "https://kotlinlang.org/docs/sealed-classes.html"
        },
        {
          "label": "Kotlin coroutines",
          "url": "https://kotlinlang.org/docs/coroutines-overview.html"
        },
        {
          "label": "Coroutine basics",
          "url": "https://kotlinlang.org/docs/coroutines-basics.html"
        },
        {
          "label": "Structured concurrency",
          "url": "https://kotlinlang.org/docs/coroutines-basics.html#structured-concurrency"
        },
        {
          "label": "Kotlin Flow",
          "url": "https://kotlinlang.org/docs/flow.html"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Kotlin Language visual model",
          "diagram": "../diagrams/kotlin-coroutines-flow.html",
          "nodes": [
            {
              "id": "caller",
              "label": "Caller",
              "sublabel": "suspend function",
              "explanation": "Suspend functions write asynchronous logic in sequential style.",
              "type": "external"
            },
            {
              "id": "scope",
              "label": "CoroutineScope",
              "sublabel": "structured concurrency",
              "explanation": "Scopes own child coroutine lifecycles, cancellation, and error propagation.",
              "type": "security"
            },
            {
              "id": "builder",
              "label": "launch / async",
              "sublabel": "start work",
              "explanation": "Builders create coroutines: launch for jobs and async for deferred results.",
              "type": "backend"
            },
            {
              "id": "dispatcher",
              "label": "Dispatcher",
              "sublabel": "thread selection",
              "explanation": "Dispatchers decide which threads execute continuation work.",
              "type": "backend"
            },
            {
              "id": "workers",
              "label": "Worker Threads",
              "sublabel": "carrier execution",
              "explanation": "Coroutine continuations are scheduled onto available worker or carrier threads.",
              "type": "cloud"
            },
            {
              "id": "flow",
              "label": "Flow",
              "sublabel": "cold asynchronous stream",
              "explanation": "Flow emits multiple values over time with suspension-aware operators.",
              "type": "messagebus"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "caller",
          "label": "Caller",
          "sublabel": "suspend function",
          "explanation": "Suspend functions write asynchronous logic in sequential style.",
          "type": "external"
        },
        {
          "id": "scope",
          "label": "CoroutineScope",
          "sublabel": "structured concurrency",
          "explanation": "Scopes own child coroutine lifecycles, cancellation, and error propagation.",
          "type": "security"
        },
        {
          "id": "builder",
          "label": "launch / async",
          "sublabel": "start work",
          "explanation": "Builders create coroutines: launch for jobs and async for deferred results.",
          "type": "backend"
        },
        {
          "id": "dispatcher",
          "label": "Dispatcher",
          "sublabel": "thread selection",
          "explanation": "Dispatchers decide which threads execute continuation work.",
          "type": "backend"
        },
        {
          "id": "workers",
          "label": "Worker Threads",
          "sublabel": "carrier execution",
          "explanation": "Coroutine continuations are scheduled onto available worker or carrier threads.",
          "type": "cloud"
        },
        {
          "id": "flow",
          "label": "Flow",
          "sublabel": "cold asynchronous stream",
          "explanation": "Flow emits multiple values over time with suspension-aware operators.",
          "type": "messagebus"
        }
      ]
    },
    {
      "id": "spring-boot",
      "title": "Spring Boot",
      "category": "core",
      "summary": "Auto-configuration, dependency injection, transactions, JPA, security, and testing.",
      "sourcePath": "../spring-boot.md",
      "diagram": "../diagrams/spring-boot-request-flow.html",
      "questions": [
        {
          "category": "General",
          "question": "What problem does Spring Boot solve?",
          "answer": "It removes repetitive Spring setup through starters, auto-configuration, embedded servers, externalized configuration, and production-ready actuator endpoints. It accelerates service creation without hiding the need to understand Spring.",
          "references": [
            {
              "label": "Spring Boot reference",
              "url": "https://docs.spring.io/spring-boot/docs/current/reference/html/"
            }
          ],
          "focus": "service"
        },
        {
          "category": "General",
          "question": "How does @Autowired resolution work?",
          "answer": "Spring resolves dependencies by type, applies qualifiers, primary/default candidates, and then fails or leaves optional dependencies unresolved. Constructor injection is preferred because dependencies are explicit, immutable, and testable.",
          "references": [
            {
              "label": "Spring core annotations",
              "url": "https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired.html"
            }
          ],
          "focus": "service"
        },
        {
          "category": "General",
          "question": "Explain the Spring bean lifecycle.",
          "answer": "Spring instantiates the bean, injects dependencies, applies awareness interfaces and post-processors, runs initialization callbacks, uses the bean, and invokes destruction callbacks when the context closes.",
          "references": [
            {
              "label": "Bean lifecycle",
              "url": "https://docs.spring.io/spring-framework/reference/core/beans/factory-nature.html"
            }
          ],
          "focus": "service"
        },
        {
          "category": "General",
          "question": "How does @Transactional work?",
          "answer": "Spring creates a proxy that starts or joins a transaction before the method and commits or rolls back afterward. Self-invocation bypasses the proxy, so internal calls do not create transactional behavior.",
          "references": [
            {
              "label": "Spring transaction management",
              "url": "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative.html"
            }
          ],
          "focus": "tx"
        },
        {
          "category": "General",
          "question": "REQUIRED vs REQUIRES_NEW?",
          "answer": "REQUIRED joins an existing transaction or creates one if absent; REQUIRES_NEW suspends the current transaction and starts an independent one. The choice affects rollback boundaries and locking behavior.",
          "references": [
            {
              "label": "Transaction propagation",
              "url": "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative.html"
            }
          ],
          "focus": "tx"
        },
        {
          "category": "General",
          "question": "What causes the JPA N+1 problem?",
          "answer": "Lazily loaded associations are fetched once per parent entity rather than in one join or batch. Use fetch joins, entity graphs, batch fetching, or DTO projections after measuring the actual query plan.",
          "references": [
            {
              "label": "Hibernate fetching",
              "url": "https://docs.jboss.org/hibernate/orm/current/userguide/html_single/Hibernate_User_Guide.html#fetching"
            }
          ],
          "focus": "repo"
        },
        {
          "category": "General",
          "question": "How does Spring Security authorize requests?",
          "answer": "A servlet filter chain authenticates the caller, builds a SecurityContext, and authorization rules decide whether each request or method is allowed. OAuth2 resource-server support validates bearer tokens such as JWTs.",
          "references": [
            {
              "label": "Spring Security",
              "url": "https://docs.spring.io/spring-security/reference/"
            }
          ],
          "focus": "filters"
        },
        {
          "category": "General",
          "question": "What is Spring AOP used for?",
          "answer": "AOP centralizes cross-cutting behavior such as transactions, security, logging, and metrics behind proxy-based method interception. It is not a general replacement for object design or explicit business logic.",
          "references": [
            {
              "label": "Spring AOP",
              "url": "https://docs.spring.io/spring-framework/reference/core/aop.html"
            }
          ],
          "focus": "filters"
        }
      ],
      "sections": [
        {
          "title": "What is Spring Boot?",
          "body": "Spring Boot dramatically reduces the configuration overhead of the Spring Framework. Where traditional Spring required hundreds of lines of XML or Java config to set up a DataSource, EntityManager, and TransactionManager, Spring Boot auto-configures them based on what's on the classpath. The embedded server means you deploy a self-contained JAR — no application server needed. This is what makes Spring Boot the dominant choice for building microservices: a new service can be running in minutes with almost no infrastructure configuration.\n\nSpring Boot is an **opinionated, convention-over-configuration** wrapper around the Spring Framework that removes the boilerplate of Spring setup.\n\n**Core features:**\n- **Auto-configuration** — scans classpath, detects dependencies, configures beans automatically. Add `spring-boot-starter-data-jpa` → DataSource, EntityManagerFactory, TransactionManager auto-configured.\n- **Embedded server** — Tomcat, Jetty, or Undertow baked in. Deploy as a runnable JAR (`java -jar app.jar`).\n- **Starter POMs** — curated, compatible dependency sets.\n- **Spring Boot Actuator** — production endpoints: `/actuator/health`, `/actuator/metrics`, `/actuator/info`, `/actuator/env`.\n- **Externalized configuration** — `application.yml` / env vars / command-line args with defined precedence order.\n\n```java\n@SpringBootApplication\n// = @Configuration + @EnableAutoConfiguration + @ComponentScan\npublic class Application {\n    public static void main(String[] args) {\n        SpringApplication.run(Application.class, args);\n    }\n}\n```\n\n**How auto-configuration works:**\n1. `@EnableAutoConfiguration` triggers classpath scan\n2. `spring.factories` (or `AutoConfiguration.imports` in Boot 3+) lists all configuration classes\n3. Each `@ConditionalOn*` annotation decides whether to activate (e.g., `@ConditionalOnClass(DataSource.class)`)\n\n**Spring Boot vs Spring Framework:** Spring requires explicit XML or Java config for every component. Spring Boot eliminates most of this with sensible defaults — you override only what differs."
        },
        {
          "title": "Spring Boot App vs Microservice",
          "body": "\"Microservice\" is an architectural style, not a framework feature. Any Spring Boot application *could* be a microservice, but simply building it with Spring Boot doesn't make it one. The defining characteristic is **bounded context ownership** — a microservice owns exactly one domain, its schema, and its deployment lifecycle. The practical distinction matters in interviews: understanding *when* to split an application into microservices (team size, scaling needs, domain boundaries) is as important as knowing *how* to build them.\n\n| Aspect | Spring Boot Application | Spring Boot Microservice |\n|---|---|---|\n| Scope | Single deployable (monolith or modular monolith) | One bounded context, one responsibility |\n| Database | May share DB with other modules | **Database per service** (independence) |\n| Communication | Internal method calls | REST / gRPC / messaging (Kafka) |\n| Deployment | Single artifact per release | Independent CI/CD, independent scaling |\n| Team ownership | Whole app per team | One service per team |\n| Failure impact | Failure affects whole app | Isolated — other services unaffected |\n\nA microservice **is** a Spring Boot application. A Spring Boot application is **not necessarily** a microservice.\n\n**When to choose microservices:**\n- Multiple teams that need to deploy independently\n- Different parts of the system have vastly different scaling needs\n- Technology diversity per domain is desired\n- Not for small teams / MVPs — distributed systems complexity is high"
        },
        {
          "title": "@Autowired — How it Works Internally",
          "body": "`@Autowired` tells Spring's IoC container to inject a dependency. The container looks up matching beans from its registry and wires them in. Constructor injection is preferred over field injection: it makes dependencies explicit (visible in the constructor signature), allows the class to be instantiated in unit tests without a Spring context (just call `new MyService(mockRepo)`), and prevents circular dependencies from being hidden at runtime. Field injection (`@Autowired` on a field) only works with reflection, making the dependency invisible and testability harder.\n\n`@Autowired` is processed by `AutowiredAnnotationBeanPostProcessor` which runs after bean instantiation.\n\n**Resolution order:**\n1. **By type** — finds all beans matching the field/parameter type\n2. **By `@Qualifier`** — if multiple candidates, `@Qualifier(\"name\")` narrows to one\n3. **By field/parameter name** — if still ambiguous, matches bean name to field name\n4. If still ambiguous → `NoUniqueBeanDefinitionException`\n\n```java\n@Service\npublic class NotificationService {\n    private final EmailSender emailSender;\n    private final SmsSender smsSender;\n\n    // Constructor injection — PREFERRED\n    @Autowired // optional in Spring 4.3+ for single constructor\n    public NotificationService(EmailSender emailSender,\n                                @Qualifier(\"twilioSms\") SmsSender smsSender) {\n        this.emailSender = emailSender;\n        this.smsSender = smsSender;\n    }\n}\n```\n\n**Why constructor injection is preferred:**\n- Dependencies are explicit and **mandatory**\n- Object is always in a valid state after construction\n- Works with `final` fields — immutable\n- No need for reflection in unit tests (just `new Service(mockDep)`)\n- Circular dependency is detected at startup (not at runtime)\n\n**Field injection** (`@Autowired` on fields) works but is discouraged — can't use `final`, harder to test, hides dependencies.\n\n**`@Primary`** — marks one bean as the default when multiple candidates exist.  \n**`@Lazy`** — defers bean initialization until first use."
        },
        {
          "title": "Spring Bean Lifecycle",
          "body": "Understanding the bean lifecycle is important for two reasons: knowing when your initialization code (`@PostConstruct`) runs (after all dependencies are injected, not at constructor time), and knowing where AOP proxies are created (step 6 — `BeanPostProcessor.postProcessAfterInitialization`). This is why `@Transactional` only works via the Spring proxy — if you call a transactional method from within the same class (self-invocation), you bypass the proxy and the transaction doesn't start.\n\n```\n┌──────────────────────────────────────────────────────────────────┐\n│ 1. Instantiation   → Constructor called                          │\n│ 2. Property inject → @Autowired fields/setters populated         │\n│ 3. Aware callbacks → BeanNameAware, ApplicationContextAware, ... │\n│ 4. BeanPostProcessor.postProcessBeforeInitialization()           │\n│ 5. @PostConstruct  → Custom init logic                           │\n│    OR InitializingBean.afterPropertiesSet()                      │\n│    OR @Bean(initMethod=\"init\")                                   │\n│ 6. BeanPostProcessor.postProcessAfterInitialization()            │\n│    (AOP proxies created here!)                                   │\n│ 7. ─── BEAN IN USE ───                                           │\n│ 8. @PreDestroy     → Cleanup (close connections, stop threads)   │\n│    OR DisposableBean.destroy()                                   │\n│    OR @Bean(destroyMethod=\"cleanup\")                             │\n└──────────────────────────────────────────────────────────────────┘\n```\n\n```java\n@Component\npublic class ConnectionPool implements InitializingBean, DisposableBean {\n    private DataSource dataSource;\n\n    @PostConstruct\n    public void init() {\n        // Called after @Autowired injection complete\n        dataSource = createPool();\n        log.info(\"Connection pool initialized with {} connections\", poolSize);\n    }\n\n    @PreDestroy\n    public void shutdown() {\n        // Called before context closes\n        dataSource.close();\n        log.info(\"Connection pool shut down\");\n    }\n}\n```\n\n**Bean Scopes:**\n| Scope | Description |\n|---|---|\n| `singleton` | **Default.** One instance per Spring context |\n| `prototype` | New instance every time the bean is requested |\n| `request` | One per HTTP request (web apps) |\n| `session` | One per HTTP session (web apps) |\n| `application` | One per ServletContext |"
        },
        {
          "title": "@Transactional",
          "body": "`@Transactional` is one of the most commonly misunderstood Spring annotations. It works by wrapping the bean in an AOP proxy — when you call `service.transfer()` from outside, you're calling the proxy, which begins a transaction, delegates to the real method, then commits or rolls back. Three common gotchas: (1) calling a `@Transactional` method from *within the same class* bypasses the proxy — no transaction; (2) `@Transactional` on `private` methods is silently ignored; (3) by default, only `RuntimeException` triggers rollback — checked exceptions don't unless you set `rollbackFor = Exception.class`.\n\nSpring wraps the annotated method in a **proxy** that manages the transaction lifecycle: begin → method executes → commit (or rollback on exception).\n\n```java\n@Service\npublic class TransferService {\n    @Transactional(\n        propagation = Propagation.REQUIRED,     // default: join existing or create new\n        isolation   = Isolation.READ_COMMITTED, // default in most DBs\n        rollbackFor = Exception.class,          // rollback on any exception (not just RuntimeException)\n        timeout     = 30,                       // 30 seconds max\n        readOnly    = false\n    )\n    public void transfer(Long fromId, Long toId, BigDecimal amount) {\n        Account from = accountRepo.findByIdForUpdate(fromId).orElseThrow();\n        Account to   = accountRepo.findByIdForUpdate(toId).orElseThrow();\n        from.debit(amount);\n        to.credit(amount);\n        // Any exception here → automatic rollback\n    }\n}\n```\n\n**Propagation levels:**\n| Propagation | Behavior |\n|---|---|\n| `REQUIRED` | Join existing tx or create new (default) |\n| `REQUIRES_NEW` | Always create new tx; suspend existing |\n| `NESTED` | Savepoint in existing tx; can partially rollback |\n| `NOT_SUPPORTED` | Suspend existing tx; run without tx |\n| `NEVER` | Throw if tx exists |\n| `MANDATORY` | Throw if no tx exists |\n\n**Critical gotchas:**\n```java\n@Service\npublic class OrderService {\n    // GOTCHA 1: self-invocation bypasses proxy\n    public void placeOrder(Order order) {\n        validateOrder(order);\n        processPayment(order); // calling @Transactional method on 'this' — proxy bypassed!\n    }\n\n    @Transactional // WON'T WORK when called from placeOrder above\n    public void processPayment(Order order) { ... }\n\n    // Fix: inject self, or use separate service class, or ApplicationContext.getBean()\n}\n\n// GOTCHA 2: @Transactional on private methods — ignored (Spring AOP uses public methods only)\n@Transactional\nprivate void doPrivateWork() { ... } // no transaction!\n\n// GOTCHA 3: default rollback only for RuntimeException\n@Transactional\npublic void save(User user) throws IOException {\n    repo.save(user);\n    fileService.write(user); // IOException thrown — NO rollback by default!\n}\n// Fix: @Transactional(rollbackFor = Exception.class)\n```"
        },
        {
          "title": "JPA and How it Works",
          "body": "JPA abstracts database operations into an object-oriented model — you work with Java objects and JPA/Hibernate translates to SQL. The EntityManager is the heart of JPA: it manages the *first-level cache* (within a transaction, the same entity reference is returned for the same PK — only one DB hit per entity per transaction). Understanding entity lifecycle states is critical for avoiding bugs like the LazyInitializationException (accessing a lazy collection on a detached entity outside a transaction).\n\n**JPA** (Jakarta Persistence API) is a **specification**. **Hibernate** is the main implementation in Spring Boot.\n\n**Core concepts:**\n\n```\nJava Object (Entity)\n      ↕ EntityManager (JPA API)\n  Hibernate (translates to SQL)\n      ↕\n    Database\n```\n\n**Entity lifecycle states:**\n| State | Description |\n|---|---|\n| **Transient** | New object, no ID, not tracked |\n| **Managed** | Tracked by EntityManager; changes auto-flushed on tx commit |\n| **Detached** | Was managed, tx ended or `em.detach(entity)` called |\n| **Removed** | Marked for deletion on next flush |\n\n```java\n@Entity\n@Table(name = \"orders\")\npublic class Order {\n    @Id\n    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = \"order_seq\")\n    @SequenceGenerator(name = \"order_seq\", sequenceName = \"order_seq\", allocationSize = 50)\n    private Long id;\n\n    @Column(nullable = false, precision = 19, scale = 4)\n    private BigDecimal total;\n\n    @ManyToOne(fetch = FetchType.LAZY)  // LAZY is best default\n    @JoinColumn(name = \"customer_id\")\n    private Customer customer;\n\n    @OneToMany(mappedBy = \"order\", cascade = CascadeType.ALL, orphanRemoval = true)\n    private List<OrderItem> items = new ArrayList<>();\n\n    @Version\n    private Long version; // optimistic locking\n}\n```\n\n**Spring Data JPA:**\n```java\npublic interface OrderRepository extends JpaRepository<Order, Long> {\n    // Method name → generated JPQL\n    List<Order> findByCustomerIdAndStatus(Long customerId, OrderStatus status);\n\n    // Custom JPQL\n    @Query(\"SELECT o FROM Order o JOIN FETCH o.items WHERE o.id = :id\")\n    Optional<Order> findWithItems(@Param(\"id\") Long id);\n\n    // Native SQL\n    @Query(value = \"SELECT * FROM orders WHERE total > :minTotal\", nativeQuery = true)\n    List<Order> findHighValueOrders(@Param(\"minTotal\") BigDecimal minTotal);\n\n    // Projections — only load needed columns\n    List<OrderSummary> findByStatus(OrderStatus status);  // interface projection\n}\n\ninterface OrderSummary {\n    Long getId();\n    BigDecimal getTotal();\n    OrderStatus getStatus();\n}\n```\n\n**N+1 problem and fix:**\n```java\n// N+1: loading orders, then for each order loading customer (N extra queries)\nList<Order> orders = orderRepo.findAll();\norders.forEach(o -> System.out.println(o.getCustomer().getName())); // N queries!\n\n// Fix 1: JOIN FETCH in JPQL\n@Query(\"SELECT o FROM Order o JOIN FETCH o.customer\")\nList<Order> findAllWithCustomer();\n\n// Fix 2: @EntityGraph\n@EntityGraph(attributePaths = {\"customer\", \"items\"})\nList<Order> findAll();\n\n// Fix 3: Batch fetching (Hibernate)\n@BatchSize(size = 50)\nprivate Customer customer;\n```"
        },
        {
          "title": "Spring MVC & REST",
          "body": "Spring MVC maps HTTP requests to Java methods through the `DispatcherServlet`, which acts as a front controller routing each request to the matching `@Controller` or `@RestController`. `@RestController` is shorthand for `@Controller + @ResponseBody` — it serializes the return value directly to JSON/XML instead of resolving a view template. `@RequestMapping` and its aliases (`@GetMapping`, `@PostMapping`, etc.) bind URL patterns and HTTP methods to handler methods. The `@RestControllerAdvice` + `@ExceptionHandler` pattern provides centralized error handling so every controller doesn't need its own try/catch.\n\n```java\n@RestController\n@RequestMapping(\"/api/v1/orders\")\n@Validated\npublic class OrderController {\n    private final OrderService orderService;\n\n    @GetMapping\n    public ResponseEntity<Page<OrderResponse>> list(\n            @RequestParam(defaultValue = \"0\") int page,\n            @RequestParam(defaultValue = \"20\") int size,\n            @RequestParam(required = false) OrderStatus status) {\n        Pageable pageable = PageRequest.of(page, size, Sort.by(\"createdAt\").descending());\n        return ResponseEntity.ok(orderService.findAll(pageable, status));\n    }\n\n    @GetMapping(\"/{id}\")\n    public ResponseEntity<OrderResponse> get(@PathVariable Long id) {\n        return ResponseEntity.ok(orderService.findById(id));\n    }\n\n    @PostMapping\n    @ResponseStatus(HttpStatus.CREATED)\n    public OrderResponse create(@Valid @RequestBody CreateOrderRequest request) {\n        return orderService.create(request);\n    }\n\n    @PatchMapping(\"/{id}/status\")\n    public ResponseEntity<Void> updateStatus(@PathVariable Long id,\n                                              @RequestBody StatusUpdate update) {\n        orderService.updateStatus(id, update.getStatus());\n        return ResponseEntity.noContent().build();\n    }\n\n    @DeleteMapping(\"/{id}\")\n    @ResponseStatus(HttpStatus.NO_CONTENT)\n    public void cancel(@PathVariable Long id) {\n        orderService.cancel(id);\n    }\n}\n```\n\n**Global exception handling:**\n```java\n@RestControllerAdvice\npublic class GlobalExceptionHandler {\n    @ExceptionHandler(EntityNotFoundException.class)\n    @ResponseStatus(HttpStatus.NOT_FOUND)\n    public ErrorResponse handleNotFound(EntityNotFoundException ex) {\n        return new ErrorResponse(\"NOT_FOUND\", ex.getMessage());\n    }\n\n    @ExceptionHandler(MethodArgumentNotValidException.class)\n    @ResponseStatus(HttpStatus.BAD_REQUEST)\n    public ErrorResponse handleValidation(MethodArgumentNotValidException ex) {\n        List<String> errors = ex.getBindingResult().getFieldErrors()\n            .stream().map(f -> f.getField() + \": \" + f.getDefaultMessage())\n            .collect(Collectors.toList());\n        return new ErrorResponse(\"VALIDATION_ERROR\", errors);\n    }\n}\n```"
        },
        {
          "title": "Spring Security & OAuth2",
          "body": "Spring Security is a filter chain — each request passes through a sequence of `Filter` instances before reaching the controller. The `SecurityFilterChain` bean configures which filters apply and in what order. In a stateless REST API, you typically disable sessions and CSRF, configure the app as an OAuth2 resource server (validates JWTs), and define authorization rules per path. The key distinction to know: **authentication** (who are you? — OpenID Connect via `id_token`) vs **authorization** (what can you do? — OAuth2 scopes and roles via `access_token`).\n\n### Role-Based Access Control\n```java\n@Configuration\n@EnableMethodSecurity(prePostEnabled = true)\npublic class SecurityConfig {\n    @Bean\n    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {\n        return http\n            .csrf(AbstractHttpConfigurer::disable)\n            .sessionManagement(s -> s.sessionCreationPolicy(STATELESS))\n            .authorizeHttpRequests(auth -> auth\n                .requestMatchers(\"/actuator/health\").permitAll()\n                .requestMatchers(\"/api/admin/**\").hasRole(\"ADMIN\")\n                .requestMatchers(HttpMethod.GET, \"/api/**\").hasAnyRole(\"USER\", \"ADMIN\")\n                .anyRequest().authenticated()\n            )\n            .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()))\n            .build();\n    }\n\n    @Bean\n    JwtDecoder jwtDecoder() {\n        return JwtDecoders.fromIssuerLocation(\"https://auth.company.com\");\n    }\n}\n\n// Method-level security\n@Service\npublic class AdminService {\n    @PreAuthorize(\"hasRole('ADMIN')\")\n    public void deleteUser(Long id) { userRepo.deleteById(id); }\n\n    @PreAuthorize(\"hasRole('ADMIN') or #userId == authentication.principal.id\")\n    public User getUser(Long userId) { return userRepo.findById(userId).orElseThrow(); }\n\n    @PostAuthorize(\"returnObject.ownerId == authentication.principal.id\")\n    public Document getDocument(Long docId) { return docRepo.findById(docId).orElseThrow(); }\n}\n```\n\n### OAuth2 Flow\n\n```mermaid\nsequenceDiagram\n    participant User\n    participant App as Your App (Client)\n    participant AS as Authorization Server\n    participant API as Resource Server (Your API)\n\n    User->>App: Click \"Login\"\n    App->>AS: GET /authorize?client_id=...&scope=...&redirect_uri=...\n    AS->>User: Login page + consent screen\n    User->>AS: Credentials + consent\n    AS->>App: Redirect with authorization_code\n    App->>AS: POST /token (code + client_secret)\n    AS->>App: access_token + id_token + refresh_token\n    App->>API: GET /api/orders (Authorization: Bearer access_token)\n    API->>AS: Validate token (or validate JWT signature locally)\n    API->>App: Protected data\n```\n\n**Authentication vs Authorization:**\n- **Authentication** (AuthN) — verifying identity: \"Who are you?\" → handled by OpenID Connect (OIDC) on top of OAuth2\n- **Authorization** (AuthZ) — verifying permissions: \"What can you do?\" → handled by OAuth2 scopes + roles\n\n**JWT structure:** `header.payload.signature`\n- Header: algorithm (`RS256`)\n- Payload: claims (`sub`, `iss`, `exp`, `roles`)\n- Signature: signed by Authorization Server's private key, verified with public key"
        },
        {
          "title": "Spring AOP",
          "body": "AOP (Aspect-Oriented Programming) solves the problem of cross-cutting concerns — behaviors that span many classes (logging, security, metrics, transactions) but don't belong in any one class's business logic. Spring AOP works through **proxy objects**: when you annotate a method with `@Transactional` or `@Cacheable`, Spring wraps your bean in a proxy at step 6 of the bean lifecycle. Calls routed through the proxy trigger the aspect advice before/after/around the real method. This is why self-invocation (`this.method()`) bypasses the proxy — you're calling the real object, not the proxy.\n\nAOP addresses **cross-cutting concerns** (logging, security, transactions, metrics) without scattering them across business logic.\n\n**Core concepts:**\n- **Aspect** — module containing cross-cutting logic\n- **Advice** — the action (before, after, around)\n- **Pointcut** — expression defining where advice applies\n- **Join point** — specific execution point (method call)\n- **Proxy** — Spring wraps the target bean (JDK proxy or CGLIB)\n\n```java\n@Aspect\n@Component\npublic class LoggingAspect {\n\n    @Around(\"@annotation(Monitored)\")  // apply where @Monitored is present\n    public Object logExecutionTime(ProceedingJoinPoint pjp) throws Throwable {\n        long start = System.currentTimeMillis();\n        String method = pjp.getSignature().toShortString();\n        try {\n            Object result = pjp.proceed(); // invoke actual method\n            log.info(\"{} completed in {}ms\", method, System.currentTimeMillis() - start);\n            return result;\n        } catch (Exception ex) {\n            log.error(\"{} failed after {}ms: {}\", method, System.currentTimeMillis() - start, ex.getMessage());\n            throw ex;\n        }\n    }\n\n    @Before(\"execution(* com.company.service.*Service.*(..))\")\n    public void logBefore(JoinPoint jp) {\n        log.debug(\"Calling: {}\", jp.getSignature());\n    }\n}\n```\n\n**`@Transactional` is an AOP advice.** When Spring creates a `@Transactional` bean, it wraps it in a proxy that intercepts method calls and manages the transaction."
        },
        {
          "title": "Docker & Deployment (EC2)",
          "body": "A multi-stage Dockerfile is the standard for Spring Boot: the **build stage** uses a full JDK image to compile and package; the **runtime stage** uses a minimal JRE image, discarding the JDK, source, and build tools. This typically cuts image size from 500MB+ to under 200MB. The JVM flags `-XX:+UseContainerSupport` and `-XX:MaxRAMPercentage=75.0` are critical in containerized environments — without them, the JVM reads the host's total RAM instead of the container's memory limit, potentially allocating a 4GB heap in a 512MB container (causing OOMKilled restarts).\n\n### Multi-Stage Dockerfile\n```dockerfile\n# Stage 1: Build\nFROM eclipse-temurin:21-jdk-alpine AS build\nWORKDIR /app\nCOPY pom.xml .\nCOPY .mvn/ .mvn/\nCOPY mvnw .\nRUN ./mvnw dependency:go-offline -q      # cache deps separately\nCOPY src ./src\nRUN ./mvnw package -DskipTests -q\n\n# Stage 2: Runtime (lean image — no JDK, no sources)\nFROM eclipse-temurin:21-jre-alpine\nRUN addgroup -S appgroup && adduser -S appuser -G appgroup\nUSER appuser\nWORKDIR /app\nCOPY --from=build /app/target/*.jar app.jar\nEXPOSE 8080\nENTRYPOINT [\"java\",\n    \"-XX:+UseContainerSupport\",\n    \"-XX:MaxRAMPercentage=75.0\",\n    \"-Djava.security.egd=file:/dev/./urandom\",\n    \"-jar\", \"app.jar\"]\n```\n\n```bash\ndocker build -t my-service:1.0 .\ndocker run -p 8080:8080 \\\n    -e SPRING_PROFILES_ACTIVE=prod \\\n    -e DB_URL=jdbc:postgresql://db:5432/mydb \\\n    --memory=512m --cpus=1 \\\n    my-service:1.0\n```\n\n### Deploy to EC2\n\n```mermaid\nflowchart LR\n    Code[Code Push\\nGitHub] --> CI[CI Pipeline\\nGitHub Actions]\n    CI --> Build[mvn package\\n+ docker build]\n    Build --> Registry[Push to ECR\\nor DockerHub]\n    Registry --> EC2[EC2 Instance\\nssh + docker pull + run]\n    EC2 --> LB[Load Balancer\\nALB]\n    LB --> Users[Users]\n```\n\n**Production steps:**\n1. Build image in CI\n2. Push to ECR (Elastic Container Registry)\n3. EC2: `docker pull` + `docker-compose up -d`\n4. Health check via ALB target group\n5. Blue-green deployment: spin up new, switch LB, drain old\n\n**Better approach:** ECS Fargate (managed containers) or EKS (Kubernetes) instead of raw EC2."
        },
        {
          "title": "Testing in Spring",
          "body": "Spring Boot's testing framework provides three layers of test slicing: `@SpringBootTest` loads the *full* application context for true integration tests (use Testcontainers for real DB); `@WebMvcTest` loads *only* the web layer (controllers, filters, advice) in isolation, with service layer mocked — fast and focused; `@DataJpaTest` loads *only* the JPA layer (repositories, entity manager) — ideal for testing queries without starting a web server. Knowing which slice to use for which purpose is a common senior interview question. Testcontainers is the modern alternative to H2 in-memory databases — it spins up a real PostgreSQL container for each test run, eliminating H2 compatibility differences.\n\n```java\n// @SpringBootTest: full context, integration test\n@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)\n@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)\n@Testcontainers\nclass OrderServiceIntegrationTest {\n    @Container\n    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>(\"postgres:16\");\n\n    @Autowired OrderService orderService;\n\n    @Test\n    void createOrder_shouldPersistAndReturnWithId() {\n        Order order = orderService.create(validRequest());\n        assertThat(order.getId()).isNotNull();\n        assertThat(order.getStatus()).isEqualTo(OrderStatus.PENDING);\n    }\n}\n\n// @WebMvcTest: test controller layer only (no DB)\n@WebMvcTest(OrderController.class)\nclass OrderControllerTest {\n    @Autowired MockMvc mvc;\n    @MockBean OrderService orderService;\n\n    @Test\n    void getOrder_notFound_returns404() throws Exception {\n        when(orderService.findById(99L)).thenThrow(new EntityNotFoundException(\"99\"));\n        mvc.perform(get(\"/api/v1/orders/99\"))\n            .andExpect(status().isNotFound())\n            .andExpect(jsonPath(\"$.error\").value(\"NOT_FOUND\"));\n    }\n}\n\n// @DataJpaTest: test repository layer only (in-memory H2 or Testcontainers)\n@DataJpaTest\nclass OrderRepositoryTest {\n    @Autowired TestEntityManager em;\n    @Autowired OrderRepository repo;\n\n    @Test\n    void findByStatus_returnsPendingOrders() {\n        em.persist(new Order(PENDING)); em.persist(new Order(COMPLETED)); em.flush();\n        assertThat(repo.findByStatus(PENDING)).hasSize(1);\n    }\n}\n```"
        }
      ],
      "references": [
        {
          "label": "Spring Boot reference",
          "url": "https://docs.spring.io/spring-boot/docs/current/reference/html/"
        },
        {
          "label": "Spring core annotations",
          "url": "https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired.html"
        },
        {
          "label": "Bean lifecycle",
          "url": "https://docs.spring.io/spring-framework/reference/core/beans/factory-nature.html"
        },
        {
          "label": "Spring transaction management",
          "url": "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative.html"
        },
        {
          "label": "Transaction propagation",
          "url": "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative.html"
        },
        {
          "label": "Hibernate fetching",
          "url": "https://docs.jboss.org/hibernate/orm/current/userguide/html_single/Hibernate_User_Guide.html#fetching"
        },
        {
          "label": "Spring Security",
          "url": "https://docs.spring.io/spring-security/reference/"
        },
        {
          "label": "Spring AOP",
          "url": "https://docs.spring.io/spring-framework/reference/core/aop.html"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Spring Boot visual model",
          "diagram": "../diagrams/spring-boot-request-flow.html",
          "nodes": [
            {
              "id": "client",
              "label": "HTTP Client",
              "sublabel": "REST request",
              "explanation": "Clients send authenticated HTTP requests with JSON payloads and headers.",
              "type": "external"
            },
            {
              "id": "filters",
              "label": "Security Filters",
              "sublabel": "authn + authz",
              "explanation": "Servlet filters authenticate credentials and enforce request-level authorization.",
              "type": "security"
            },
            {
              "id": "controller",
              "label": "REST Controller",
              "sublabel": "validation + mapping",
              "explanation": "Controllers map HTTP input, validate payloads, and call application services.",
              "type": "frontend"
            },
            {
              "id": "service",
              "label": "Service Layer",
              "sublabel": "domain logic",
              "explanation": "Services coordinate domain rules and are usually the transactional boundary.",
              "type": "backend"
            },
            {
              "id": "tx",
              "label": "Transaction Proxy",
              "sublabel": "commit or rollback",
              "explanation": "The transactional proxy starts or joins a transaction and commits or rolls back.",
              "type": "security"
            },
            {
              "id": "repo",
              "label": "JPA Repository",
              "sublabel": "persistence operations",
              "explanation": "Repositories translate repository calls into SQL and manage entity persistence.",
              "type": "database"
            },
            {
              "id": "db",
              "label": "Relational DB",
              "sublabel": "durable state",
              "explanation": "The database enforces constraints, isolation, durability, and query execution.",
              "type": "database"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "client",
          "label": "HTTP Client",
          "sublabel": "REST request",
          "explanation": "Clients send authenticated HTTP requests with JSON payloads and headers.",
          "type": "external"
        },
        {
          "id": "filters",
          "label": "Security Filters",
          "sublabel": "authn + authz",
          "explanation": "Servlet filters authenticate credentials and enforce request-level authorization.",
          "type": "security"
        },
        {
          "id": "controller",
          "label": "REST Controller",
          "sublabel": "validation + mapping",
          "explanation": "Controllers map HTTP input, validate payloads, and call application services.",
          "type": "frontend"
        },
        {
          "id": "service",
          "label": "Service Layer",
          "sublabel": "domain logic",
          "explanation": "Services coordinate domain rules and are usually the transactional boundary.",
          "type": "backend"
        },
        {
          "id": "tx",
          "label": "Transaction Proxy",
          "sublabel": "commit or rollback",
          "explanation": "The transactional proxy starts or joins a transaction and commits or rolls back.",
          "type": "security"
        },
        {
          "id": "repo",
          "label": "JPA Repository",
          "sublabel": "persistence operations",
          "explanation": "Repositories translate repository calls into SQL and manage entity persistence.",
          "type": "database"
        },
        {
          "id": "db",
          "label": "Relational DB",
          "sublabel": "durable state",
          "explanation": "The database enforces constraints, isolation, durability, and query execution.",
          "type": "database"
        }
      ]
    },
    {
      "id": "microservices-patterns",
      "title": "Microservices Patterns",
      "category": "core",
      "summary": "Service boundaries, discovery, gateways, resilience, sagas, and observability.",
      "sourcePath": "../microservices-patterns.md",
      "diagram": "../diagrams/microservices-runtime.html",
      "questions": [
        {
          "category": "General",
          "question": "When are microservices a good fit?",
          "answer": "They fit when independent scaling, deployment autonomy, organizational ownership, and fault isolation outweigh distributed-system complexity. Small or simple systems often start faster with a modular monolith.",
          "references": [
            {
              "label": "Microservices patterns",
              "url": "https://microservices.io/patterns/index.html"
            }
          ],
          "focus": "svc_a"
        },
        {
          "category": "General",
          "question": "Client-side vs server-side service discovery?",
          "answer": "Client-side discovery puts registry lookup and load balancing in the client; server-side discovery routes through a load balancer or platform that knows healthy instances. Kubernetes and cloud load balancers favor the server-side model.",
          "references": [
            {
              "label": "Client-side discovery",
              "url": "https://microservices.io/patterns/client-side-discovery"
            },
            {
              "label": "server-side discovery",
              "url": "https://microservices.io/patterns/server-side-discovery"
            }
          ],
          "focus": "discovery"
        },
        {
          "category": "General",
          "question": "What belongs in an API gateway?",
          "answer": "Routing, authentication, rate limits, request/response transformation, protocol termination, and centralized observability. Avoid putting core business rules in the gateway because that creates a distributed monolith bottleneck.",
          "references": [
            {
              "label": "API gateway pattern",
              "url": "https://microservices.io/patterns/apigateway.html"
            }
          ],
          "focus": "gateway"
        },
        {
          "category": "General",
          "question": "How does a circuit breaker work?",
          "answer": "It monitors failures and opens after a threshold, failing fast instead of repeatedly calling an unhealthy dependency. After a cooldown it allows trial requests and closes again if they succeed.",
          "references": [
            {
              "label": "Resilience4j circuit breaker",
              "url": "https://resilience4j.readme.io/docs/circuitbreaker"
            }
          ],
          "focus": "svc_a"
        },
        {
          "category": "General",
          "question": "Retry vs timeout vs circuit breaker?",
          "answer": "Timeouts bound waiting, retries recover from transient failure, and circuit breakers prevent load amplification when failure persists. They must be configured together with budgets and idempotency.",
          "references": [
            {
              "label": "AWS reliability patterns",
              "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/timeouts-retries-and-backoff-with-jitter.html"
            }
          ],
          "focus": "svc_a"
        },
        {
          "category": "General",
          "question": "What is the Saga pattern?",
          "answer": "A saga coordinates a multi-service transaction through a sequence of local transactions, with compensating actions when a step fails. Choreography uses events; orchestration uses a central coordinator.",
          "references": [
            {
              "label": "Saga pattern",
              "url": "https://microservices.io/patterns/data/saga.html"
            }
          ],
          "focus": "svc_a"
        },
        {
          "category": "General",
          "question": "Why database per service?",
          "answer": "It preserves service autonomy and independent evolution. The cost is that joins and transactions across services require API composition, sagas, events, or CQRS rather than shared database access.",
          "references": [
            {
              "label": "Database per service",
              "url": "https://microservices.io/patterns/data/database-per-service.html"
            }
          ],
          "focus": "svc_a"
        },
        {
          "category": "General",
          "question": "What observability is required in microservices?",
          "answer": "Structured logs, metrics, distributed traces with correlation IDs, health checks, and service-level indicators. Without them, failures become impossible to localize across service boundaries.",
          "references": [
            {
              "label": "OpenTelemetry",
              "url": "https://opentelemetry.io/docs/"
            }
          ],
          "focus": "obs"
        }
      ],
      "sections": [
        {
          "title": "Advantages of Microservices",
          "body": "Microservices decompose a large system into small, independently deployable services — each owning its domain, its data, and its deployment pipeline. The main gains are organizational as much as technical: Conway's Law states that systems mirror the communication structure of the teams that build them. Small teams with clear boundaries ship faster. But microservices are not a silver bullet — they introduce distributed systems complexity (network failures, eventual consistency, distributed tracing) that a monolith simply doesn't have. Choose them when the team and operational maturity justify it.\n\n| Advantage | Detail |\n|---|---|\n| Independent deployment | Each service has its own CI/CD. Ship `OrderService` without touching `UserService`. |\n| Independent scaling | Scale only what's under load. `PaymentService` under Black Friday, not everything. |\n| Fault isolation | `InventoryService` crash doesn't take down `OrderService` (with circuit breakers). |\n| Technology diversity | Python ML service, Java backend, Node.js BFF — choose the right tool per domain. |\n| Team autonomy | Conway's Law: org structure → system architecture. One team, one service, one domain. |\n| Smaller codebases | Easier to understand, test, and onboard new devs. |\n\n**Trade-offs (be ready to discuss):**\n- Distributed systems complexity (network latency, partial failures)\n- Eventual consistency — no simple ACID across services\n- Operational overhead — N services = N deployments, N log streams, N dashboards\n- Data duplication — no foreign keys across service boundaries\n- Testing complexity — integration tests are hard\n\n**When NOT to use microservices:** small teams, MVP, tight data consistency needs, limited DevOps maturity."
        },
        {
          "title": "Service Discovery",
          "body": "In a dynamic environment (containers starting and stopping, auto-scaling, rolling deployments), IP addresses and ports change constantly. Service discovery solves this by having each service register itself with a registry on startup and deregister on shutdown. The caller queries the registry for current instances instead of a hardcoded IP. *Client-side* discovery (Eureka + Ribbon/Spring Cloud LoadBalancer) puts the routing logic in the client; *server-side* discovery (AWS ALB, Kubernetes Service) puts it in the infrastructure.\n\nWithout service discovery, services hardcode each other's IPs — brittle and unmanageable.\n\n```mermaid\nflowchart TD\n    OS[Order Service] -->|1 - register host:port on start| SR[(Service Registry\\nEureka / Consul)]\n    PS[Payment Service] -->|1 - register| SR\n    IS[Inventory Service] -->|1 - register| SR\n    OS -->|2 - lookup Payment Service| SR\n    SR -->|3 - return available instances| OS\n    OS -->|4 - call with client-side LB| PS\n    SR -->|heartbeat check| OS\n    SR -->|heartbeat check| PS\n```\n\n### Client-Side Discovery (Netflix Eureka)\n```java\n// application.yml — register with Eureka\neureka:\n  client:\n    service-url:\n      defaultZone: http://eureka-server:8761/eureka/\n  instance:\n    prefer-ip-address: true\n    lease-renewal-interval-in-seconds: 10\n    lease-expiration-duration-in-seconds: 30\nspring:\n  application:\n    name: order-service  # service ID in registry\n\n// Caller uses service name, Spring Cloud LB resolves\n@LoadBalanced  // adds RestTemplate interceptor for client-side LB\n@Bean\nRestTemplate restTemplate() { return new RestTemplate(); }\n\n// Usage\nrestTemplate.getForObject(\"http://payment-service/api/payments\", PaymentDto.class);\n```\n\n### Server-Side Discovery (AWS ALB + ECS, Consul + Envoy)\nClient calls stable DNS name → Load Balancer queries registry → routes to healthy instance. Client knows nothing about instances.\n\n**Health checks:** each service exposes `/actuator/health`. Registry removes unhealthy instances automatically."
        },
        {
          "title": "API Gateway",
          "body": "An API Gateway solves the problem of exposing many internal services to external clients. Without it, clients must know the address of every service, handle auth for each, and deal with CORS from multiple origins. The gateway centralizes cross-cutting concerns: authentication/authorization (validate JWT once, forward user context downstream), rate limiting, request routing, SSL termination, request/response transformation, and observability. It's the boundary between the public internet and the internal service mesh.\n\nThe API Gateway is the **single entry point** for all external traffic.\n\n```mermaid\nflowchart TD\n    Mobile[Mobile Client]\n    Web[Web Client]\n    GW[API Gateway\\nSpring Cloud Gateway / Kong / AWS API GW]\n\n    Mobile --> GW\n    Web --> GW\n\n    GW -->|Route: /api/orders/**| OS[Order Service]\n    GW -->|Route: /api/products/**| PS[Product Service]\n    GW -->|Route: /api/users/**| US[User Service]\n    GW -->|Route: /api/payments/**| PAY[Payment Service]\n\n    GW -.->|Cross-cutting| Auth[JWT Validation]\n    GW -.->|Cross-cutting| RL[Rate Limiting]\n    GW -.->|Cross-cutting| Log[Logging & Tracing]\n```\n\n**Responsibilities:**\n- **Routing** — path-based routing to backend services\n- **Authentication** — validate JWT/API keys before forwarding\n- **Rate limiting** — protect backends from abuse\n- **SSL termination** — one certificate to manage at the edge\n- **Request/response transformation** — header manipulation, response aggregation\n- **Circuit breaking** — don't forward to unhealthy backends\n- **Observability** — centralized access logs, distributed trace injection\n\n```yaml\n# Spring Cloud Gateway configuration\nspring:\n  cloud:\n    gateway:\n      routes:\n        - id: order-service\n          uri: lb://order-service          # lb:// = load-balanced via Eureka\n          predicates:\n            - Path=/api/orders/**\n          filters:\n            - StripPrefix=0\n            - name: RequestRateLimiter\n              args:\n                redis-rate-limiter.replenishRate: 100\n                redis-rate-limiter.burstCapacity: 200\n\n      # Auth filter applied globally\n      default-filters:\n        - TokenRelay=              # forward JWT downstream\n        - name: CircuitBreaker\n          args:\n            name: myCircuitBreaker\n            fallbackUri: forward:/fallback\n```"
        },
        {
          "title": "Auto-scaling & New Instance Detection",
          "body": "Auto-scaling is what makes microservices truly elastic. When traffic spikes, the orchestration platform (Kubernetes HPA or AWS Auto Scaling) creates new instances — but those instances are worthless unless traffic actually reaches them. The mechanism that makes this seamless is the combination of service registration (the new instance announces itself), health checking (the registry validates it's ready), and cache refresh (the gateway or load balancer picks it up within seconds). Understanding this flow is critical for designing zero-downtime deployments.\n\n**Question: \"5 microservices running. We deploy one more instance of `order-service`. How does the system detect it and route traffic without client-side changes?\"**\n\n```mermaid\nsequenceDiagram\n    participant New as New order-service Instance\n    participant Eureka as Service Registry (Eureka)\n    participant GW as API Gateway\n    participant Client\n\n    New->>Eureka: POST /eureka/apps/ORDER-SERVICE {host, port, health}\n    Eureka->>Eureka: Add to registry\n    GW->>Eureka: Refresh registry (every 30s by default)\n    Eureka->>GW: Updated instance list: [instance1, instance2, instance3]\n    Client->>GW: GET /api/orders/123\n    GW->>New: Route to new instance (load-balanced automatically)\n```\n\n**Step by step:**\n1. New instance starts → registers with Eureka (`spring.application.name: order-service`)\n2. Sends heartbeat every 10s (configurable)\n3. API Gateway periodically refreshes its local cache of instances from Eureka (every 30s)\n4. Spring Cloud LoadBalancer distributes requests across all healthy instances\n5. Client calls same URL — completely unaware of new instance\n6. If new instance fails health check → Eureka removes it → Gateway stops routing to it\n\n**With Spring Cloud Gateway + Discovery Locator:**\n```yaml\nspring:\n  cloud:\n    gateway:\n      discovery:\n        locator:\n          enabled: true                   # auto-creates routes for all Eureka services\n          lower-case-service-id: true     # /order-service/** routes auto-created\n```\nZero manual configuration needed for new services."
        },
        {
          "title": "Communication Patterns",
          "body": "Choosing the right communication pattern is one of the most consequential microservices decisions. Synchronous patterns (REST, gRPC) are simple and give immediate feedback, but create **temporal coupling** — both services must be up simultaneously. Asynchronous patterns (Kafka, SQS) decouple services in time but introduce eventual consistency and require more careful error handling. A pragmatic rule: use synchronous for read queries and user-facing operations where you need an immediate response; use async messaging for state-changing events that can be processed independently.\n\n```mermaid\nflowchart LR\n    subgraph Synchronous\n        A[Service A] -->|HTTP REST| B[Service B]\n        A2[Service A] -->|gRPC| B2[Service B]\n    end\n    subgraph Asynchronous\n        C[Service C] -->|publish| K[(Kafka Topic)]\n        K -->|consume| D[Service D]\n        K -->|consume| E[Service E]\n    end\n```\n\n| | REST | gRPC | Kafka |\n|---|---|---|---|\n| Protocol | HTTP/1.1 or HTTP/2 | HTTP/2 + Protobuf | TCP (own protocol) |\n| Coupling | Temporal | Temporal | Decoupled |\n| Latency | Medium | Low (~3× faster than REST) | Higher (eventual) |\n| Schema | OpenAPI (optional) | `.proto` (enforced) | Avro/JSON Schema Registry |\n| Streaming | Limited (SSE/WebSocket) | Native bidirectional | Replayed, retained |\n| Use case | Public APIs, CRUD | Internal, high-throughput | Events, fan-out, audit |\n\n**Feign Client (declarative REST):**\n```java\n@FeignClient(name = \"payment-service\", fallback = PaymentFallback.class)\npublic interface PaymentClient {\n    @PostMapping(\"/api/payments\")\n    PaymentResponse charge(@RequestBody PaymentRequest request);\n}\n\n@Component\nclass PaymentFallback implements PaymentClient {\n    @Override\n    public PaymentResponse charge(PaymentRequest request) {\n        return PaymentResponse.pending(\"Payment service unavailable\");\n    }\n}\n```"
        },
        {
          "title": "Resilience Patterns",
          "body": "In microservices, one slow or failing service can exhaust the thread pool of its callers — triggering a cascade failure that brings down the entire system. Resilience patterns break this cascade. The Circuit Breaker detects repeated failures and \"trips open\" — immediately rejecting calls with a fallback instead of queuing up slow requests. Bulkhead isolates dependencies into separate thread pools. Retry with jitter handles transient failures. Together, they implement the key principle: *fail fast and degrade gracefully*.\n\n### Circuit Breaker\n\nPrevents cascade failures by stopping calls to a failing service. The state machine has three states: **Closed** (normal operation, calls pass through), **Open** (calls fail immediately with fallback — no load on the downstream service), and **Half-Open** (probe requests to test if downstream recovered).\n\n```mermaid\nstateDiagram-v2\n    [*] --> Closed: Normal operation\n    Closed --> Open: Failure threshold exceeded\\n(e.g., 50% failures in 10s)\n    Open --> HalfOpen: After wait duration (e.g., 60s)\n    HalfOpen --> Closed: Probe request succeeds\n    HalfOpen --> Open: Probe request fails\n    Open --> Open: All calls fail fast\\n(fallback executed)\n```\n\n```java\n// application.yml (Resilience4j)\nresilience4j:\n  circuitbreaker:\n    instances:\n      payment-service:\n        sliding-window-size: 10\n        minimum-number-of-calls: 5\n        failure-rate-threshold: 50\n        wait-duration-in-open-state: 60s\n        permitted-number-of-calls-in-half-open-state: 3\n\n// Usage\n@CircuitBreaker(name = \"payment-service\", fallbackMethod = \"paymentFallback\")\n@Retry(name = \"payment-service\", fallbackMethod = \"paymentFallback\")\n@TimeLimiter(name = \"payment-service\")\npublic CompletableFuture<PaymentResponse> charge(PaymentRequest request) {\n    return CompletableFuture.supplyAsync(() -> paymentClient.charge(request));\n}\n\nprivate CompletableFuture<PaymentResponse> paymentFallback(PaymentRequest req, Throwable t) {\n    log.warn(\"Payment service unavailable, using fallback\", t);\n    return CompletableFuture.completedFuture(PaymentResponse.queued());\n}\n```\n\n### Bulkhead\n\nIsolate failures by limiting concurrent calls per dependency.\n```java\n@Bulkhead(name = \"payment-service\", type = Bulkhead.Type.THREADPOOL)\npublic CompletableFuture<PaymentResponse> charge(PaymentRequest req) { ... }\n```\n\n### Retry with Exponential Backoff + Jitter\n```java\n@Retry(name = \"external-api\")\n// application.yml:\n# max-attempts: 3\n# wait-duration: 500ms\n# exponential-backoff-multiplier: 2   → waits 500ms, 1000ms, 2000ms\n# randomized-wait-factor: 0.5         → adds jitter (prevents thundering herd)\n```\n\n### Timeout\nAlways set timeouts. A service waiting forever degrades the whole system.\n```java\n// Feign client timeout\nfeign:\n  client:\n    config:\n      payment-service:\n        connect-timeout: 1000\n        read-timeout: 5000\n```"
        },
        {
          "title": "Data Management",
          "body": "The \"database per service\" rule is the heart of microservices data independence. If two services share a database, they implicitly share their deployment — a schema change in one service can break the other, and you can't independently scale or evolve them. The trade-off is that cross-service queries become expensive (API composition) and you lose ACID transactions across service boundaries (requiring Saga). Embrace denormalization: it's acceptable, even necessary, to store the same field in multiple services' databases.\n\n### Database per Service\n\n```mermaid\nflowchart TD\n    OS[Order Service] --> ODB[(PostgreSQL\\norders, order_items)]\n    PS[Product Service] --> PDB[(MongoDB\\nproducts, catalog)]\n    US[User Service] --> UDB[(MySQL\\nusers, profiles)]\n    CS[Cart Service] --> CDB[(Redis\\ncart data)]\n```\n\n**Why separate DBs:**\n- Services evolve their schema independently\n- Technology choice per use case\n- No coupling through shared tables\n- Independent scaling (PostgreSQL vs Redis vs Mongo)\n\n**Consequences:**\n- No foreign keys across services — reference by ID only\n- Cross-service queries require API calls or denormalized read models\n- Distributed transactions require Saga (no ACID)\n\n### API Composition for Cross-Service Queries\n```java\n@Service\npublic class OrderDashboardService {\n    public OrderDashboard getDashboard(Long orderId) {\n        // Parallel calls to 3 services\n        CompletableFuture<Order> orderFuture = supplyAsync(() -> orderClient.getOrder(orderId));\n        CompletableFuture<Customer> custFuture = supplyAsync(() -> customerClient.getCustomer(orderId));\n        CompletableFuture<Payment> payFuture = supplyAsync(() -> paymentClient.getPayment(orderId));\n\n        return CompletableFuture.allOf(orderFuture, custFuture, payFuture)\n            .thenApply(v -> new OrderDashboard(orderFuture.join(), custFuture.join(), payFuture.join()))\n            .join();\n    }\n}\n```"
        },
        {
          "title": "Saga Pattern",
          "body": "When a business operation spans multiple services (e.g., placing an order involves payment, inventory, and shipping), you can't use a single ACID transaction — each service owns its own database. The Saga pattern solves this by decomposing the operation into a sequence of local transactions, each publishing an event or sending a command. If any step fails, compensating transactions undo the previous steps. **Choreography** distributes the logic across services via events; **orchestration** centralizes it in a coordinator. Both have trade-offs in visibility and coupling.\n\nManages distributed transactions across multiple services **without a 2-phase commit lock**.\n\nEach step has a **compensating transaction** (the \"undo\" operation).\n\n### Choreography (event-driven, decentralized)\n\n```mermaid\nsequenceDiagram\n    participant OS as Order Service\n    participant Kafka\n    participant PS as Payment Service\n    participant IS as Inventory Service\n\n    OS->>OS: Save order (PENDING)\n    OS->>Kafka: OrderCreated\n    PS->>PS: Charge payment\n    PS->>Kafka: PaymentProcessed\n    IS->>IS: Reserve inventory\n    IS->>Kafka: InventoryReserved\n    OS->>OS: Update order (CONFIRMED)\n\n    Note over OS,IS: On failure: publish compensation events\n    IS->>Kafka: InventoryFailed\n    PS->>Kafka: PaymentRefunded (compensation)\n    OS->>OS: Update order (FAILED)\n```\n\n### Orchestration (centralized coordinator)\n\n```mermaid\nsequenceDiagram\n    participant Saga as Saga Orchestrator\n    participant PS as Payment Service\n    participant IS as Inventory Service\n    participant NS as Notification Service\n\n    Saga->>PS: ProcessPayment\n    PS-->>Saga: PaymentSuccess\n    Saga->>IS: ReserveInventory\n    IS-->>Saga: InventoryFailed\n    Saga->>PS: RefundPayment (compensate)\n    PS-->>Saga: RefundSuccess\n    Saga->>NS: NotifyFailure\n```\n\n**Choreography vs Orchestration:**\n| | Choreography | Orchestration |\n|---|---|---|\n| Coupling | Loose — services react to events | Central coordinator |\n| Visibility | Hard — flow distributed across services | Easy — single place to debug |\n| Complexity | Each service must know compensations | Orchestrator manages complexity |\n| Use when | Simple flows, few services | Complex workflows, many steps |"
        },
        {
          "title": "CQRS & Event Sourcing",
          "body": "CQRS recognizes that read and write workloads have fundamentally different characteristics. Writes need strong consistency, validation, and transactional integrity. Reads need fast, flexible queries — often joins across multiple entities. By separating them into distinct models (and optionally distinct services and databases), each can be optimized independently. Event Sourcing takes this further: instead of storing the *current state*, you store the full *history of events*. State becomes a projection — a view derived by replaying events. This gives you a complete audit log, time-travel queries, and the ability to build new read models retroactively.\n\n### CQRS — Command Query Responsibility Segregation\n\nSeparate the **write model** (commands) from the **read model** (queries). Different optimizations for each.\n\n```mermaid\nflowchart LR\n    Client --> GW[API Gateway]\n    GW -->|POST commands| WS[Write Service\\nOptimized for consistency]\n    WS --> WDB[(Write DB\\nNormalized PostgreSQL)]\n    WDB -->|publish events| MQ[(Kafka)]\n    MQ -->|project| RDB[(Read DB\\nDenormalized MongoDB / Redis)]\n    GW -->|GET queries| RS[Read Service\\nOptimized for query speed]\n    RS --> RDB\n```\n\n**Why:** write model needs strong consistency + validation. Read model needs fast queries for complex joins. They can even be different services with different databases.\n\n### Event Sourcing\n\nInstead of storing current state, store the **full history of events**. State = replay of all events.\n\n```\nEvents stored:\n1. AccountOpened {id: 42, owner: \"Alice\"}\n2. MoneyDeposited {id: 42, amount: 1000}\n3. MoneyWithdrawn {id: 42, amount: 200}\n4. MoneyDeposited {id: 42, amount: 500}\n\nCurrent state = replay → balance: 1300\n```\n\n```java\n// Event store\npublic class BankAccount {\n    private final List<DomainEvent> changes = new ArrayList<>();\n    private BigDecimal balance = BigDecimal.ZERO;\n\n    public void deposit(BigDecimal amount) {\n        apply(new MoneyDeposited(id, amount)); // apply event\n    }\n\n    private void apply(MoneyDeposited event) {\n        this.balance = this.balance.add(event.getAmount());\n        this.changes.add(event); // store event\n    }\n}\n```\n\n**Benefits:** full audit log, time-travel (reconstruct state at any point), multiple read models from same event stream.  \n**Costs:** complexity, eventual consistency, event schema evolution."
        },
        {
          "title": "Distributed Tracing & Observability",
          "body": "In a microservices system, a single user request may touch 10 services. When something goes wrong — high latency, an error, a partial failure — you need to trace the full request journey across all services. This is the problem distributed tracing solves. A `traceId` is generated at the entry point (API Gateway) and propagated through every service via HTTP headers or Kafka message headers. Each service creates a `span` — a timed unit of work — and reports it to a trace aggregator (Jaeger, Zipkin). Combined with structured logs and Prometheus metrics, the three pillars give you full observability.\n\n**Three pillars:**\n- **Metrics** — aggregated numbers (Prometheus + Grafana)\n- **Logs** — timestamped events (ELK stack, CloudWatch)\n- **Traces** — full request journey across services (Jaeger, Zipkin, AWS X-Ray)\n\n```mermaid\nflowchart LR\n    Client -->|traceId: abc123| GW[API Gateway]\n    GW -->|traceId: abc123| OS[Order Service]\n    OS -->|traceId: abc123| PS[Payment Service]\n    OS -->|traceId: abc123| IS[Inventory Service]\n    OS -->|traceId: abc123| NS[Notification Service]\n    OS --> Zipkin[(Zipkin / Jaeger\\nTrace aggregation)]\n    PS --> Zipkin\n    IS --> Zipkin\n```\n\n```yaml\n# application.yml — Micrometer + Zipkin\nmanagement:\n  tracing:\n    sampling:\n      probability: 1.0    # 100% in dev, 10% in prod\n  zipkin:\n    tracing:\n      endpoint: http://zipkin:9411/api/v2/spans\n```\n\n**Key metrics to monitor:** request rate, error rate, latency percentiles (p50/p95/p99), saturation (queue depth, CPU), resource utilization.\n\n**Structured logging:**\n```java\nlog.info(\"Order created\",\n    StructuredArguments.kv(\"orderId\", order.getId()),\n    StructuredArguments.kv(\"customerId\", order.getCustomerId()),\n    StructuredArguments.kv(\"total\", order.getTotal()));\n// JSON output: {\"level\":\"INFO\",\"orderId\":42,\"customerId\":7,\"total\":\"150.00\",...}\n```"
        },
        {
          "title": "Security in Microservices",
          "body": "Security in microservices is layered: the API Gateway is the public boundary that handles TLS termination, JWT validation, and rate limiting. Inside the cluster, services communicate over a private network — but you still need service-to-service authentication (mTLS, handled by a service mesh like Istio) to prevent a compromised internal service from calling others freely. At the application layer, `@PreAuthorize` scopes permissions to the operation. Secrets (DB passwords, API keys) must never be in code or ConfigMaps — use a secrets manager and rotate regularly.\n\n```mermaid\nflowchart LR\n    Client -->|HTTPS + JWT| GW[API Gateway\\nValidate JWT\\nRate limit]\n    GW -->|Forward JWT\\nor service token| OS[Order Service]\n    OS -->|mTLS| PS[Payment Service]\n    OS -->|mTLS| IS[Inventory Service]\n    GW -.->|Validate with| AS[Auth Server\\nKeycloak / Cognito]\n```\n\n**Layers:**\n1. **Edge (API Gateway):** TLS termination, JWT validation, rate limiting, WAF\n2. **Service-to-service (internal):** mTLS (mutual TLS) or service mesh (Istio)\n3. **Application:** `@PreAuthorize` + scope validation\n4. **Data:** field-level encryption for sensitive data (PII, PAN)\n\n**Secrets management:** never hardcode. Use AWS Secrets Manager, HashiCorp Vault, or Kubernetes Secrets. Rotate regularly."
        }
      ],
      "references": [
        {
          "label": "Microservices patterns",
          "url": "https://microservices.io/patterns/index.html"
        },
        {
          "label": "Client-side discovery",
          "url": "https://microservices.io/patterns/client-side-discovery"
        },
        {
          "label": "server-side discovery",
          "url": "https://microservices.io/patterns/server-side-discovery"
        },
        {
          "label": "API gateway pattern",
          "url": "https://microservices.io/patterns/apigateway.html"
        },
        {
          "label": "Resilience4j circuit breaker",
          "url": "https://resilience4j.readme.io/docs/circuitbreaker"
        },
        {
          "label": "AWS reliability patterns",
          "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/timeouts-retries-and-backoff-with-jitter.html"
        },
        {
          "label": "Saga pattern",
          "url": "https://microservices.io/patterns/data/saga.html"
        },
        {
          "label": "Database per service",
          "url": "https://microservices.io/patterns/data/database-per-service.html"
        },
        {
          "label": "OpenTelemetry",
          "url": "https://opentelemetry.io/docs/"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Microservices Patterns visual model",
          "diagram": "../diagrams/microservices-runtime.html",
          "nodes": [
            {
              "id": "client",
              "label": "Clients",
              "sublabel": "web + mobile",
              "explanation": "Clients interact through a controlled API edge rather than directly with internal services.",
              "type": "external"
            },
            {
              "id": "gateway",
              "label": "API Gateway",
              "sublabel": "routing + auth + quotas",
              "explanation": "The gateway terminates public traffic, authenticates callers, routes requests, and applies quotas.",
              "type": "security"
            },
            {
              "id": "svc_a",
              "label": "Order Service",
              "sublabel": "owner: orders",
              "explanation": "A service owns its domain logic and data boundary.",
              "type": "backend"
            },
            {
              "id": "svc_b",
              "label": "Payment Service",
              "sublabel": "owner: payments",
              "explanation": "Independent services deploy and scale separately.",
              "type": "backend"
            },
            {
              "id": "discovery",
              "label": "Service Discovery",
              "sublabel": "healthy instances",
              "explanation": "Discovery or platform networking finds healthy service instances.",
              "type": "cloud"
            },
            {
              "id": "bus",
              "label": "Event Broker",
              "sublabel": "async integration",
              "explanation": "The broker decouples services through events, retries, and consumer scaling.",
              "type": "messagebus"
            },
            {
              "id": "obs",
              "label": "Observability",
              "sublabel": "traces + metrics + logs",
              "explanation": "Central telemetry connects requests and events across service boundaries.",
              "type": "cloud"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "client",
          "label": "Clients",
          "sublabel": "web + mobile",
          "explanation": "Clients interact through a controlled API edge rather than directly with internal services.",
          "type": "external"
        },
        {
          "id": "gateway",
          "label": "API Gateway",
          "sublabel": "routing + auth + quotas",
          "explanation": "The gateway terminates public traffic, authenticates callers, routes requests, and applies quotas.",
          "type": "security"
        },
        {
          "id": "svc_a",
          "label": "Order Service",
          "sublabel": "owner: orders",
          "explanation": "A service owns its domain logic and data boundary.",
          "type": "backend"
        },
        {
          "id": "svc_b",
          "label": "Payment Service",
          "sublabel": "owner: payments",
          "explanation": "Independent services deploy and scale separately.",
          "type": "backend"
        },
        {
          "id": "discovery",
          "label": "Service Discovery",
          "sublabel": "healthy instances",
          "explanation": "Discovery or platform networking finds healthy service instances.",
          "type": "cloud"
        },
        {
          "id": "bus",
          "label": "Event Broker",
          "sublabel": "async integration",
          "explanation": "The broker decouples services through events, retries, and consumer scaling.",
          "type": "messagebus"
        },
        {
          "id": "obs",
          "label": "Observability",
          "sublabel": "traces + metrics + logs",
          "explanation": "Central telemetry connects requests and events across service boundaries.",
          "type": "cloud"
        }
      ]
    },
    {
      "id": "distributed-systems-architecture",
      "title": "Distributed Systems",
      "category": "core",
      "summary": "Consensus, consistency, replication, failure containment, and distributed coordination.",
      "sourcePath": "../distributed-systems-architecture.md",
      "diagram": "../diagrams/distributed-consensus-flow.html",
      "questions": [
        {
          "category": "General",
          "question": "Why are distributed systems hard?",
          "answer": "Networks are unreliable and latency is nonzero, nodes fail independently, clocks are imperfect, and state can diverge. Correct design must assume partial failure rather than treating remote calls like local calls.",
          "references": [
            {
              "label": "Fallacies of distributed computing",
              "url": "https://en.wikipedia.org/wiki/Fallacies_of_distributed_computing"
            }
          ],
          "focus": "state"
        },
        {
          "category": "General",
          "question": "CP vs AP systems?",
          "answer": "CP systems prefer consistency and may reject operations during partitions; AP systems remain available and reconcile divergence later. The choice depends on business cost of stale or conflicting data.",
          "references": [
            {
              "label": "PACELC paper",
              "url": "https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf"
            }
          ],
          "focus": "log"
        },
        {
          "category": "General",
          "question": "How does Raft achieve consensus?",
          "answer": "Raft elects a leader, replicates log entries to a majority, and commits entries only after quorum acknowledgment. Leader election and log matching preserve safety across failures.",
          "references": [
            {
              "label": "Raft paper",
              "url": "https://raft.github.io/raft.pdf"
            }
          ],
          "focus": "leader"
        },
        {
          "category": "General",
          "question": "Why is idempotency essential?",
          "answer": "Retries are inevitable in distributed systems, so operations must be safe to perform more than once. Idempotency keys and unique constraints convert uncertain retries into controlled duplicates.",
          "references": [
            {
              "label": "Stripe idempotent APIs",
              "url": "https://stripe.com/docs/api/idempotent_requests"
            }
          ],
          "focus": "protect"
        },
        {
          "category": "General",
          "question": "At-most-once vs at-least-once vs exactly-once?",
          "answer": "At-most-once can lose messages, at-least-once can duplicate them, and exactly-once semantics require transactional coordination or careful deduplication within a bounded scope. In practice consumers still need idempotency.",
          "references": [
            {
              "label": "Kafka semantics",
              "url": "https://kafka.apache.org/documentation/#semantics"
            }
          ],
          "focus": "leader"
        },
        {
          "category": "General",
          "question": "What is the bulkhead pattern?",
          "answer": "It isolates resources such as thread pools, connections, queues, or tenants so one failing dependency or workload cannot consume everything. Bulkheads contain failure rather than preventing it.",
          "references": [
            {
              "label": "AWS bulkhead guidance",
              "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/bulkhead.html"
            }
          ],
          "focus": "protect"
        },
        {
          "category": "General",
          "question": "Why not use wall-clock time for ordering?",
          "answer": "Clocks drift and can move backward, so timestamps do not create reliable causal ordering. Logical clocks, hybrid clocks, version vectors, or consensus-generated ordering are safer depending on the requirement.",
          "references": [
            {
              "label": "Spanner TrueTime",
              "url": "https://cloud.google.com/spanner/docs/true-time-external-consistency"
            }
          ],
          "focus": "log"
        },
        {
          "category": "General",
          "question": "How prevent cascade failures?",
          "answer": "Use timeouts, bounded retries with jitter, circuit breakers, bulkheads, load shedding, queues, backpressure, and graceful degradation. Retry storms often amplify outages more than the original failure.",
          "references": [
            {
              "label": "AWS retries guidance",
              "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/timeouts-retries-and-backoff-with-jitter.html"
            }
          ],
          "focus": "protect"
        }
      ],
      "sections": [
        {
          "title": "Fundamentals",
          "body": "Distributed systems involve multiple computers communicating over a network to appear as a single coherent system. This adds enormous complexity: each machine can fail independently, messages between them can be lost or delayed, and there's no shared clock to agree on the order of events. The key insight is that partial failures — where some components work and others don't — are the hardest to handle, because the system must decide whether a slow node is dead or just slow.\n\n### Why Distributed Systems Are Hard\n\n| Problem | Description |\n|---|---|\n| **Partial failure** | Some nodes die, others don't; caller can't distinguish slow from dead |\n| **No global clock** | Can't rely on timestamps to order events across nodes |\n| **Network unreliability** | Messages lost, duplicated, delayed, reordered |\n| **No shared memory** | Coordination only via message passing |\n| **Byzantine faults** | Nodes can lie/send incorrect data (rare, but exists in blockchains) |\n\n### Fallacies of Distributed Computing (Deutsch, 1994)\n1. The network is reliable\n2. Latency is zero\n3. Bandwidth is infinite\n4. The network is secure\n5. Topology doesn't change\n6. There is one administrator\n7. Transport cost is zero\n8. The network is homogeneous\n\n**Practical implication:** Design for failure at every layer — retries, timeouts, circuit breakers, idempotency.\n\n### The 8 Key Metrics\n\n| Metric | Definition |\n|---|---|\n| Latency | Time for one operation (p50/p95/p99 matter more than average) |\n| Throughput | Operations per second |\n| Availability | % of time system responds correctly |\n| Durability | Probability data survives hardware failure |\n| Consistency | Whether all nodes see the same data |\n| Scalability | Ability to handle increased load |\n| Fault tolerance | Ability to continue despite failures |\n| Partition tolerance | Ability to work despite network splits |"
        },
        {
          "title": "CAP, PACELC & Consistency Models",
          "body": "CAP theorem defines the fundamental trade-off every distributed database must make during a network partition. PACELC extends it to the non-partition case — even when everything is healthy, there's still a choice between faster responses (lower latency) and stronger consistency (more coordination rounds). Understanding this helps you choose the right database for a use case: financial systems need strong consistency (CP), while social media feeds tolerate eventual consistency (AP) for lower latency.\n\n### CAP Theorem\n\nIn the presence of a **network partition**, a system must choose between **Consistency** (all nodes return same value) and **Availability** (every request gets a response).\n\n```mermaid\ngraph TD\n    P[Partition Tolerance\\nRequired in practice]\n    C[Consistency\\nAll reads see latest write]\n    A[Availability\\nEvery request responds]\n    P --- C\n    P --- A\n    CP[\"CP Systems:\\nZooKeeper, etcd, HBase\\nPostgres + synchronous replication\"]\n    AP[\"AP Systems:\\nCassandra, DynamoDB\\nCouchDB, Riak\"]\n    CP -.-> C\n    AP -.-> A\n```\n\n### PACELC Extension\n\nEven **without** partition, there's still a trade-off:  \n**P**artition → **A**vailability vs **C**onsistency  \n**E**lse (no partition) → **L**atency vs **C**onsistency\n\n| System | Partition Choice | Normal Choice |\n|---|---|---|\n| DynamoDB | AP | EL (low latency) |\n| Cassandra | AP | EL |\n| PostgreSQL | CP | EC (strong consistency) |\n| CockroachDB | CP | EC |\n| MongoDB | CP (default) | EC |\n\n### Consistency Models (weakest → strongest)\n\n| Model | Description | Example |\n|---|---|---|\n| **Eventual** | Replicas converge given no new writes | Cassandra default, DNS |\n| **Monotonic reads** | You never read older data after reading newer | Cassandra sessions |\n| **Read-your-writes** | You always see your own writes | After POST, GET shows it |\n| **Session consistency** | Within a session: monotonic reads + read-your-writes | Mongo session |\n| **Sequential** | Operations ordered globally but not real-time | Multi-leader replication |\n| **Linearizable** | Operations appear instantaneous; strongest | Single-leader sync |\n| **Serializability** | Transactions equivalent to some serial order | ACID databases |\n| **Strict serializability** | Linearizable + serializable | Spanner, FoundationDB |"
        },
        {
          "title": "Consensus Algorithms",
          "body": "Consensus algorithms solve the problem of getting multiple nodes to agree on a single value, even when some nodes fail or messages are lost. This is needed for leader election (which node handles writes?), distributed locks (who owns the resource?), and configuration management (what's the current config?). Raft is the algorithm used by etcd (which powers Kubernetes) — understanding it helps explain how cluster state remains consistent even when nodes restart.\n\n### Why Consensus?\n\nNeeded when multiple nodes must agree on a value (leader election, distributed lock, config changes). Must tolerate up to f failures with 2f+1 nodes.\n\n### Raft\n\nUsed in: **etcd**, CockroachDB, TiKV. Designed for understandability.\n\n```mermaid\nstateDiagram-v2\n    [*] --> Follower\n    Follower --> Candidate: election timeout\\n(no heartbeat from leader)\n    Candidate --> Leader: received majority votes\n    Candidate --> Follower: discovers higher term\\nor another leader\n    Leader --> Follower: discovers higher term\n    Leader --> Leader: heartbeats to followers\n```\n\n**Raft Log Replication Flow:**\n1. Client sends write to **Leader**\n2. Leader appends to its log (uncommitted)\n3. Leader sends `AppendEntries` RPC to all followers\n4. When majority (quorum) ack → **commit** + apply to state machine\n5. Leader notifies followers of commit in next heartbeat\n\n**Split Brain prevention:** At most one leader per term. A node only votes once per term. Requires majority (quorum) to elect → guarantees no two leaders.\n\n### Paxos (simplified)\n\nTwo phases: **Prepare** (get promise not to accept older proposals) → **Accept** (propose value). Multi-Paxos adds leader to reduce round trips. More powerful but harder to implement/understand than Raft.\n\n### Practical Quorum\n\nWith N replicas, write to W, read from R. **R + W > N** guarantees strong consistency:\n- N=3, W=2, R=2 → strong (overlap guaranteed)\n- N=3, W=1, R=1 → eventual (no overlap guarantee)\n- N=5, W=3, R=3 → strong, tolerates 2 failures"
        },
        {
          "title": "Time & Ordering",
          "body": "Without a global clock, distributed systems can't rely on timestamps to determine the order of events — two machines' clocks can drift by hundreds of milliseconds. Logical clocks solve this by tracking *causality* (if A caused B, then A happened before B) rather than wall-clock time. This is critical for conflict resolution in replicated systems, debugging distributed traces, and implementing snapshot isolation.\n\n### Logical Clocks\n\n**Lamport Clock:** Each event increments counter. `send(max(local, received) + 1)`. Establishes **happened-before** partial ordering — if a→b then L(a) < L(b), but NOT vice versa.\n\n**Vector Clock:** Each node maintains a vector `[n1, n2, n3]`. Captures causality:\n```\nNode A: [1,0,0] → sends to B\nNode B: [1,1,0] → receives from A, merges max of each element\n```\nIf `VC(a) < VC(b)` → a happened before b. If neither ≤ other → concurrent.\n\n### Hybrid Logical Clocks (HLC)\n\nCombines physical clock + logical clock. Used in CockroachDB. Provides causality without losing real-time ordering.\n\n### Google Spanner TrueTime\n\nUses GPS clocks + atomic clocks. Provides bounded uncertainty window `[earliest, latest]`. Waits out the uncertainty before committing → **external consistency** (strictest).\n\n### Why Not NTP for Ordering?\n\nNTP accuracy: ±10-500ms. Not sufficient for distributed ordering. Clock skew can cause events to appear out of order. Never use `System.currentTimeMillis()` for distributed sequencing."
        },
        {
          "title": "Fault Tolerance",
          "body": "Fault tolerance is the ability of a system to continue operating correctly when components fail. In distributed systems, failures are not exceptional — they're expected. The design goal is to make failures invisible to end users through redundancy, automatic detection, and recovery. The hardest part is failure *detection*: a node that's slow looks identical to a node that's dead, and the wrong decision (declare it dead too early) causes split-brain; too late causes cascading timeouts.\n\n### Failure Detection\n\n| Mechanism | How | Drawback |\n|---|---|---|\n| **Heartbeat** | Periodic signals; missing = suspected dead | Binary: healthy or dead |\n| **Phi Accrual** | Continuous suspicion level (0.0–∞) | More complex to implement |\n| **Gossip Protocol** | Nodes share state with random peers; converges O(log N) | Eventual, not instant |\n| **SWIM Protocol** | Membership via indirect probing | Default in HashiCorp tools |\n\n### Bulkhead Pattern\n\nIsolate thread pools per dependency to prevent cascade failures:\n\n```java\n// Without bulkhead: one slow dependency exhausts all 200 threads\n// With bulkhead: inventory gets 20 threads, payment gets 20 threads\n@Bulkhead(name = \"inventory\", type = Bulkhead.Type.THREADPOOL,\n          fallbackMethod = \"inventoryFallback\")\npublic CompletableFuture<Inventory> getInventory(Long id) {\n    return CompletableFuture.supplyAsync(() -> inventoryClient.get(id));\n}\n\npublic CompletableFuture<Inventory> inventoryFallback(Long id, Exception e) {\n    return CompletableFuture.completedFuture(Inventory.unavailable());\n}\n```\n\n### Retry + Backoff + Jitter\n\n```java\n// Exponential backoff with full jitter\nlong delay = (long)(Math.pow(2, attempt) * baseDelayMs * Math.random());\ndelay = Math.min(delay, maxDelayMs);\nThread.sleep(delay);\n```\n\n**Without jitter:** all retried requests arrive simultaneously → **thundering herd**  \n**With jitter:** spread over time window → graceful recovery\n\n### Timeout Hierarchy\n\n```\nConnect timeout (fast) < Read timeout < Circuit breaker threshold\n```\n\nAlways set both: `connectTimeout` (TCP SYN→SYN-ACK) and `readTimeout` (first byte of response).\n\n### Cascade Failure Prevention\n\n```mermaid\nflowchart LR\n    Client --> CB[Circuit Breaker\\nClosed → Open → HalfOpen]\n    CB -->|Closed| Service[Downstream Service]\n    CB -->|Open| Fallback[Cached Response\\nor Degraded Mode]\n    CB -->|HalfOpen - probe| Service\n```\n\nSee `microservices-patterns.md` for Resilience4j implementation."
        },
        {
          "title": "Idempotency",
          "body": "Idempotency is the property where performing an operation multiple times produces the same result as performing it once. In distributed systems, this is not a nice-to-have — it is **essential for correctness**. Networks fail, clients retry, messages are redelivered (at-least-once delivery). Without idempotency, retries cause duplicate payments, duplicate orders, or corrupted state. Designing operations to be idempotent means the system is *safe to retry* — a property that makes every other failure-handling mechanism (retries, circuit breakers, saga compensation) reliable.\n\n### Why Idempotency Matters\n\n```mermaid\nsequenceDiagram\n    participant C as Client\n    participant S as Service\n    participant DB as Database\n\n    C->>S: POST /payments (amount=100, key=uuid-abc)\n    S->>DB: INSERT payment (idempotency_key=uuid-abc)\n    Note over S: Network timeout — client didn't get response\n    C->>S: POST /payments (amount=100, key=uuid-abc) ← RETRY\n    S->>DB: Check: key=uuid-abc already exists?\n    DB-->>S: Yes — return stored result\n    S-->>C: 200 OK (same result, no duplicate charge)\n```\n\nWithout the idempotency check: the retry creates a second payment of 100 → customer charged twice.\n\n### HTTP Idempotency by Method\n\n| Method | Idempotent? | Safe? | Reason |\n|---|---|---|---|\n| GET | ✅ Yes | ✅ Yes | Read-only, no side effects |\n| HEAD | ✅ Yes | ✅ Yes | Read-only |\n| PUT | ✅ Yes | ❌ No | Replace resource — same result each time |\n| DELETE | ✅ Yes | ❌ No | Delete once or 10 times → resource gone |\n| PATCH | ❌ No (usually) | ❌ No | `set name=X` is idempotent; `increment by 1` is not |\n| POST | ❌ No | ❌ No | Creates new resource each call — not idempotent by default |\n\n**Making POST idempotent:** require clients to send an `Idempotency-Key` header (UUID generated client-side). Server stores the result keyed by this UUID and returns the stored response on duplicate requests.\n\n### Implementation Patterns\n\n**Pattern 1: Idempotency Key + Response Cache (HTTP APIs)**\n\n```java\n// Server-side idempotency handler\n@PostMapping(\"/payments\")\npublic ResponseEntity<PaymentResult> createPayment(\n        @RequestHeader(\"Idempotency-Key\") String idempotencyKey,\n        @RequestBody PaymentRequest request) {\n\n    // 1. Check if this key was already processed\n    Optional<PaymentResult> cached = idempotencyStore.get(idempotencyKey);\n    if (cached.isPresent()) {\n        return ResponseEntity.ok(cached.get()); // return stored result, no reprocessing\n    }\n\n    // 2. Acquire distributed lock for this key (prevents concurrent duplicate requests)\n    try (var lock = redisson.getLock(\"idem:\" + idempotencyKey).tryLock(5, 30, SECONDS)) {\n        // Re-check after acquiring lock (another thread may have processed meanwhile)\n        cached = idempotencyStore.get(idempotencyKey);\n        if (cached.isPresent()) return ResponseEntity.ok(cached.get());\n\n        // 3. Process the payment\n        PaymentResult result = paymentService.charge(request);\n\n        // 4. Store result with TTL (e.g., 24 hours)\n        idempotencyStore.save(idempotencyKey, result, Duration.ofHours(24));\n        return ResponseEntity.status(201).body(result);\n    }\n}\n```\n\n**Pattern 2: Database Unique Constraint (Event Consumers / Kafka)**\n\n```java\n// INSERT ... ON CONFLICT DO NOTHING — atomic deduplication at DB level\n@Transactional\npublic void processPaymentEvent(PaymentEvent event) {\n    // Unique constraint on event_id prevents double-processing\n    int inserted = jdbcTemplate.update(\n        \"INSERT INTO processed_events (event_id, processed_at) VALUES (?, ?) \" +\n        \"ON CONFLICT (event_id) DO NOTHING\",\n        event.getId(), Instant.now()\n    );\n\n    if (inserted == 0) {\n        log.warn(\"Duplicate event {}, skipping\", event.getId());\n        return; // already processed\n    }\n\n    // Business logic runs only if this is a new event\n    paymentService.execute(event);\n}\n```\n\n**Pattern 3: Conditional Update (Optimistic Idempotency)**\n\n```java\n// Use a \"processed\" flag or state transition to make operations idempotent\n@Transactional\npublic void fulfillOrder(Long orderId) {\n    Order order = orderRepo.findById(orderId).orElseThrow();\n\n    // Idempotent: if already fulfilled, do nothing\n    if (order.getStatus() == OrderStatus.FULFILLED) {\n        log.info(\"Order {} already fulfilled\", orderId);\n        return;\n    }\n\n    // Transition is idempotent: PAID → FULFILLED (only runs once)\n    order.setStatus(OrderStatus.FULFILLED);\n    order.setFulfilledAt(Instant.now());\n    orderRepo.save(order);\n    inventoryService.release(orderId);\n}\n```\n\n**Pattern 4: Natural Idempotency (Design the operation itself)**\n\n```java\n// Instead of: increment stock by 5 (NOT idempotent — retry doubles it)\n// Use: set stock to absolute value (idempotent)\nUPDATE products SET stock = :newStock WHERE id = :id\n// Or: make the update conditional on current state\nUPDATE products SET stock = stock - 1 WHERE id = :id AND stock > 0 AND version = :version\n```\n\n### Idempotency in Message-Driven Systems\n\nIn Kafka / async systems with at-least-once delivery, **every consumer must be idempotent**. Strategies:\n\n| Strategy | Mechanism | Use Case |\n|---|---|---|\n| DB unique constraint | `ON CONFLICT DO NOTHING` on `event_id` | Simple, reliable |\n| Redis `SET NX` | Set key only if not exists; TTL = message retention | High-throughput, short dedup window |\n| Outbox table | Process = insert to outbox; idempotency on `event_id` FK | Combined with outbox pattern |\n| Event sourcing | Events are facts; replaying the same event = same state transition | Audit-oriented systems |\n| Business key | Natural business idempotency (e.g., order can only be paid once) | Domain-level |\n\n### Key Rules for Idempotent Design\n\n1. **Idempotency key must be client-generated** — not server-generated. The client must send the same key on retries.\n2. **Store the full response, not just a flag** — so duplicate requests get the exact same response.\n3. **TTL on the idempotency store** — 24 hours is typical (matches client retry window).\n4. **Idempotency key scope** — per operation type, not global (same key can be reused for different payment endpoints).\n5. **Distinguish retry from fraud** — same key from same client = retry; same amount from different key = potential duplicate order (business logic decision)."
        },
        {
          "title": "Distributed Transactions",
          "body": "A distributed transaction spans multiple services or databases and must succeed or fail atomically across all of them. This is one of the hardest problems in distributed systems because the coordinator and participants can fail independently at any point. 2PC was the classic solution but has a fatal blocking problem. For microservices, the Saga pattern is preferred — it decomposes the transaction into a sequence of local transactions with compensating actions for rollback, accepting eventual consistency instead of strict atomicity.\n\n### 2-Phase Commit (2PC)\n\n```mermaid\nsequenceDiagram\n    participant Coord as Coordinator\n    participant P1 as Participant 1\n    participant P2 as Participant 2\n\n    Coord->>P1: Phase 1: Prepare\n    Coord->>P2: Phase 1: Prepare\n    P1-->>Coord: Ready (locked resources)\n    P2-->>Coord: Ready (locked resources)\n    Note over Coord: Decide: all Ready → Commit\n    Coord->>P1: Phase 2: Commit\n    Coord->>P2: Phase 2: Commit\n    P1-->>Coord: Ack\n    P2-->>Coord: Ack\n```\n\n**Fatal flaw:** Coordinator fails after Phase 1 but before Phase 2 → participants **block indefinitely** (holding locks). 2PC is a **blocking protocol**.\n\n**Why not in microservices:** Tight coupling, blocks resources, coordinator SPOF, network failures leave system in doubt.\n\n### XA Transactions\n\nStandard protocol for 2PC across multiple resource managers (DBs, MQ). Supported by JTA/Atomikos in Java. Same blocking problem as 2PC.\n\n### Saga Pattern (Preferred)\n\nSequence of local transactions; each publishes an event or sends a message. On failure, **compensating transactions** undo completed steps.\n\n```\nOrderCreated → ReserveInventory → ProcessPayment → ShipOrder\n                              ↓ (payment fails)\n              ReleaseInventory ← (compensation)\n```\n\nKey difference from 2PC: **no locking**, eventual consistency, compensations are business logic.\n\n### TCC (Try-Confirm-Cancel)\n\nEach service implements 3 operations:\n- **Try:** Reserve/validate resources (but don't commit)\n- **Confirm:** Finalize the reservation\n- **Cancel:** Release the reservation\n\nMore code per service but avoids long-held locks."
        },
        {
          "title": "Data Structures for Distribution",
          "body": "Some distributed problems can be solved elegantly with the right data structure, avoiding the need for coordination altogether. CRDTs allow replicas to diverge and merge without conflict — perfect for use cases where eventual consistency is acceptable. Bloom filters and HyperLogLog trade a small probability of error for dramatic memory savings — essential at scale where exact counts would require unbounded memory.\n\n### CRDTs (Conflict-Free Replicated Data Types)\n\nData structures that can be merged without conflict — no coordination needed:\n\n| CRDT | Behavior | Example |\n|---|---|---|\n| G-Counter | Increment only | Distributed like counts |\n| PN-Counter | Increment + decrement | Inventory count |\n| LWW-Register | Last-write-wins (by timestamp) | Profile updates |\n| OR-Set | Add/remove with tags | Shopping cart |\n| 2P-Set | Add/remove (once) | Tombstone-based deletion |\n\nUsed in: Redis, Cassandra counters, collaborative editing (CRDTs power Google Docs-style sync).\n\n### Bloom Filters\n\nProbabilistic data structure: test if element **might be** in set (false positives possible, no false negatives). Space-efficient.\n\n```\nUse cases:\n- Check if user exists before DB lookup (avoid unnecessary queries)\n- Cassandra/HBase use bloom filters per SSTable to avoid disk reads\n- URL deduplication in crawlers\n- Chrome's safe browsing list\n```\n\n### HyperLogLog\n\nEstimate cardinality (count distinct) with ~1.5% error using only ~1.5KB of memory.  \n`PFADD` / `PFCOUNT` in Redis. Used for: unique visitor counts, distinct query values.\n\n### Consistent Hashing\n\nSee `system-design.md` for full explanation. Used in: Cassandra, Dynamo, Memcached, load balancers.\n\nKey property: adding/removing a node only remaps K/N keys (not all keys)."
        },
        {
          "title": "Architectural Patterns",
          "body": "Architectural patterns provide proven structural blueprints for organizing code. In distributed systems, the right architecture determines how easily you can test business logic without a database, swap infrastructure, and evolve independently. Hexagonal architecture keeps the domain pure — no framework or DB dependencies in business logic. DDD provides the vocabulary and boundaries for decomposing complex domains. These concepts directly inform microservice decomposition (bounded contexts map to services).\n\n### Hexagonal Architecture (Ports & Adapters)\n\n```mermaid\nflowchart LR\n    subgraph Adapters_In[\"Driving Adapters (Input)\"]\n        REST[REST Controller]\n        CLI[CLI]\n        Kafka_In[Kafka Consumer]\n    end\n    subgraph Core[\"Domain Core\"]\n        Port_In[Input Port\\nuse case interface]\n        Domain[Domain Model\\nEntities, Value Objects]\n        Port_Out[Output Port\\nrepository interface]\n    end\n    subgraph Adapters_Out[\"Driven Adapters (Output)\"]\n        DB[JPA Repository]\n        MQ[Kafka Producer]\n        HTTP[HTTP Client]\n    end\n    REST & CLI & Kafka_In --> Port_In --> Domain --> Port_Out\n    Port_Out --> DB & MQ & HTTP\n```\n\n**Benefits:** Domain has zero infrastructure dependencies. Adapters are swappable. Testing the domain is pure unit tests — no mocks of infrastructure.\n\n### Clean Architecture Dependency Rule\n\n```\n[Frameworks/Drivers] → [Interface Adapters] → [Use Cases] → [Entities]\n```\n\nDependencies **always point inward**. Inner layers never depend on outer layers. Business rules (use cases, entities) are independent of UI, DB, and external services.\n\n### Domain-Driven Design (DDD) Key Concepts\n\n| Concept | Description |\n|---|---|\n| **Bounded Context** | Explicit boundary where a model applies; each service owns its context |\n| **Aggregate** | Cluster of objects treated as a unit; one root entity guards consistency |\n| **Domain Event** | Something that happened in the domain; triggers side effects |\n| **Value Object** | Immutable; defined by its attributes, not identity (e.g., Money, Address) |\n| **Repository** | Abstraction for accessing aggregates |\n| **Anti-Corruption Layer** | Translates between bounded contexts to prevent model leakage |\n\n```java\n// Aggregate root — guards invariants\npublic class Order {\n    private OrderId id;\n    private List<OrderItem> items;   // child entities\n    private Money totalAmount;       // value object\n    private OrderStatus status;\n\n    public void addItem(Product product, int qty) {\n        if (status != OrderStatus.DRAFT) throw new IllegalStateException(\"...\");\n        items.add(new OrderItem(product, qty));\n        this.totalAmount = calculateTotal();\n    }\n    // Only Order can modify its items — external code cannot directly touch items\n}\n```\n\n### Event-Driven Architecture vs Request/Response\n\n| Aspect | Request/Response | Event-Driven |\n|---|---|---|\n| Coupling | Temporal (must both be running) | Loose (async) |\n| Complexity | Simple | Higher (eventual consistency) |\n| Scalability | Limited by slowest service | High (buffer in broker) |\n| Consistency | Strong (synchronous) | Eventual |\n| Observability | Easier (request trace) | Requires correlation IDs |\n| Best for | User queries, CRUD | State changes, workflows |\n\n### Strangler Fig Pattern\n\nGradually migrate a monolith to microservices:\n\n```mermaid\nflowchart LR\n    Client --> Proxy[API Gateway / Proxy]\n    Proxy -->|legacy routes| Monolith[Monolith\\nlegacy code]\n    Proxy -->|new routes| MS1[Payment Microservice]\n    Proxy -->|new routes| MS2[Order Microservice]\n    MS1 & MS2 -->|eventually| Monolith\n```\n\nRoute specific paths to new services, gradually. Monolith shrinks (strangled) until fully replaced.\n\n### Anti-Patterns in Distributed Systems\n\n| Anti-Pattern | Problem | Fix |\n|---|---|---|\n| **Distributed Monolith** | Microservices with tight coupling / shared DB | Proper bounded contexts, DB per service |\n| **Chatty Services** | Too many small inter-service calls | Aggregate in API gateway or use BFF |\n| **Synchronous Everything** | All calls sync → cascade failures | Mix with async/events where appropriate |\n| **Shared Database** | Services share a schema → coupling | Each service owns its data |\n| **Mega-Service** | Service grows back into monolith | Enforce single responsibility |"
        }
      ],
      "references": [
        {
          "label": "Fallacies of distributed computing",
          "url": "https://en.wikipedia.org/wiki/Fallacies_of_distributed_computing"
        },
        {
          "label": "PACELC paper",
          "url": "https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf"
        },
        {
          "label": "Raft paper",
          "url": "https://raft.github.io/raft.pdf"
        },
        {
          "label": "Stripe idempotent APIs",
          "url": "https://stripe.com/docs/api/idempotent_requests"
        },
        {
          "label": "Kafka semantics",
          "url": "https://kafka.apache.org/documentation/#semantics"
        },
        {
          "label": "AWS bulkhead guidance",
          "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/bulkhead.html"
        },
        {
          "label": "Spanner TrueTime",
          "url": "https://cloud.google.com/spanner/docs/true-time-external-consistency"
        },
        {
          "label": "AWS retries guidance",
          "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/timeouts-retries-and-backoff-with-jitter.html"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Distributed Systems visual model",
          "diagram": "../diagrams/distributed-consensus-flow.html",
          "nodes": [
            {
              "id": "client",
              "label": "Client Request",
              "sublabel": "write or read",
              "explanation": "Clients need consistent results despite partial node and network failures.",
              "type": "external"
            },
            {
              "id": "leader",
              "label": "Consensus Leader",
              "sublabel": "serialize writes",
              "explanation": "A leader proposes log entries and coordinates replication.",
              "type": "backend"
            },
            {
              "id": "followers",
              "label": "Follower Quorum",
              "sublabel": "majority replication",
              "explanation": "A majority must persist entries before commit in quorum-based consensus.",
              "type": "backend"
            },
            {
              "id": "log",
              "label": "Replicated Log",
              "sublabel": "ordered operations",
              "explanation": "The replicated log gives replicas the same operation order.",
              "type": "database"
            },
            {
              "id": "state",
              "label": "State Machines",
              "sublabel": "deterministic apply",
              "explanation": "Each correct replica applies the same log sequence to reach the same state.",
              "type": "database"
            },
            {
              "id": "protect",
              "label": "Failure Controls",
              "sublabel": "timeouts + retries + bulkheads",
              "explanation": "Fault-tolerance controls contain partial failures and prevent retry amplification.",
              "type": "security"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "client",
          "label": "Client Request",
          "sublabel": "write or read",
          "explanation": "Clients need consistent results despite partial node and network failures.",
          "type": "external"
        },
        {
          "id": "leader",
          "label": "Consensus Leader",
          "sublabel": "serialize writes",
          "explanation": "A leader proposes log entries and coordinates replication.",
          "type": "backend"
        },
        {
          "id": "followers",
          "label": "Follower Quorum",
          "sublabel": "majority replication",
          "explanation": "A majority must persist entries before commit in quorum-based consensus.",
          "type": "backend"
        },
        {
          "id": "log",
          "label": "Replicated Log",
          "sublabel": "ordered operations",
          "explanation": "The replicated log gives replicas the same operation order.",
          "type": "database"
        },
        {
          "id": "state",
          "label": "State Machines",
          "sublabel": "deterministic apply",
          "explanation": "Each correct replica applies the same log sequence to reach the same state.",
          "type": "database"
        },
        {
          "id": "protect",
          "label": "Failure Controls",
          "sublabel": "timeouts + retries + bulkheads",
          "explanation": "Fault-tolerance controls contain partial failures and prevent retry amplification.",
          "type": "security"
        }
      ]
    },
    {
      "id": "system-design",
      "title": "System Design",
      "category": "design",
      "summary": "Interview framework, scalability, CAP/PACELC, caching, sharding, and classic designs.",
      "sourcePath": "../system-design.md",
      "diagram": "../diagrams/system-design-scaling-path.html",
      "questions": [
        {
          "category": "General",
          "question": "How do you structure a system design interview answer?",
          "answer": "Clarify requirements, estimate scale, draw the high-level design, deep dive critical components, then analyze bottlenecks and trade-offs. Keep the design iterative and state assumptions explicitly.",
          "references": [
            {
              "label": "AWS architecture center",
              "url": "https://aws.amazon.com/architecture/"
            }
          ],
          "focus": "api"
        },
        {
          "category": "General",
          "question": "SLA vs SLO vs SLI?",
          "answer": "SLI is the measured indicator, SLO is the internal target, and SLA is the external customer commitment. Error budget is the allowed unreliability derived from the SLO.",
          "references": [
            {
              "label": "Google SRE",
              "url": "https://sre.google/sre-book/service-level-objectives/"
            }
          ],
          "focus": "api"
        },
        {
          "category": "General",
          "question": "What does CAP really mean?",
          "answer": "During a network partition, a system must choose between consistency and availability. It is not a general pick-two slogan; behavior outside partitions is a separate latency/consistency trade-off captured by PACELC.",
          "references": [
            {
              "label": "CAP theorem paper",
              "url": "https://www.comp.nus.edu.sg/~gilbert/pubs/BrewersConjecture-SigAct.pdf"
            }
          ],
          "focus": "api"
        },
        {
          "category": "General",
          "question": "Horizontal vs vertical scaling?",
          "answer": "Vertical scaling increases machine size and is simple but capped; horizontal scaling adds machines and requires statelessness, load balancing, shared external state, and failure handling.",
          "references": [
            {
              "label": "AWS reliability pillar",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html"
            }
          ],
          "visual": "scaling-path",
          "focus": "lb"
        },
        {
          "category": "General",
          "question": "Cache-aside vs write-through?",
          "answer": "Cache-aside loads into cache on a miss and can serve stale data; write-through updates cache and database synchronously, improving consistency at the cost of write latency.",
          "references": [
            {
              "label": "AWS caching patterns",
              "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/caching.html"
            }
          ],
          "visual": "caching-cdn",
          "focus": "cache"
        },
        {
          "category": "General",
          "question": "Why use consistent hashing?",
          "answer": "It maps keys and nodes onto a hash ring so adding or removing a node redistributes only a small portion of keys instead of remapping nearly everything. Virtual nodes improve balance.",
          "references": [
            {
              "label": "Consistent hashing paper",
              "url": "https://people.eecs.berkeley.edu/~sylvia/papers/consistenthashing.pdf"
            }
          ],
          "visual": "sharding-consistent-hashing",
          "focus": "hash"
        },
        {
          "category": "General",
          "question": "How design a URL shortener at scale?",
          "answer": "Use a unique key-generation strategy, fast key-value lookup, write persistence, cache hot redirects, asynchronous analytics, and capacity estimates. Discuss collisions, abuse, expiration, and read/write ratio.",
          "references": [
            {
              "label": "System design primer",
              "url": "https://github.com/donnemartin/system-design-primer"
            }
          ],
          "visual": "url-shortener",
          "focus": "api"
        },
        {
          "category": "General",
          "question": "How implement distributed rate limiting?",
          "answer": "Keep shared atomic counters or tokens in Redis and use algorithms such as token bucket or sliding window. The limiter must fail closed or open deliberately and handle clock skew and burst policy.",
          "references": [
            {
              "label": "Redis rate limiting",
              "url": "https://redis.io/learn/develop/java/spring/rate-limiting"
            }
          ],
          "visual": "rate-limiter",
          "focus": "algo"
        },
        {
          "category": "General",
          "question": "How design a notification system at scale?",
          "answer": "Accept notification requests through an API, buffer work in priority queues, route by user preference and channel, render templates, isolate provider integrations in workers, use bounded retries and DLQs, and record delivery status.",
          "references": [
            {
              "label": "AWS SQS",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html"
            }
          ],
          "visual": "notification-system",
          "focus": "router"
        },
        {
          "category": "General",
          "question": "How design a chat system?",
          "answer": "Use persistent connections for realtime delivery, a durable ordered message store for canonical history, fan-out for online recipients, push notifications for offline users, approximate presence, partitioning by conversation or user, and explicit duplicate/ordering semantics.",
          "references": [
            {
              "label": "WebSockets RFC",
              "url": "https://datatracker.ietf.org/doc/html/rfc6455"
            },
            {
              "label": "Kafka design",
              "url": "https://kafka.apache.org/documentation/#design"
            }
          ],
          "visual": "chat-system",
          "focus": "msg"
        },
        {
          "category": "General",
          "question": "How decompose request latency?",
          "answer": "Split the path into DNS, connection setup, edge, load balancer, application, cache, database, downstream calls, serialization, and client rendering. Use traces and latency SLIs to find the dominant and tail contributors.",
          "references": [
            {
              "label": "Google SRE monitoring",
              "url": "https://sre.google/sre-book/monitoring-distributed-systems/"
            }
          ],
          "visual": "request-lifecycle",
          "focus": "trace"
        },
        {
          "category": "General",
          "question": "L4 vs L7 load balancing?",
          "answer": "L4 balances connections using network-level information; L7 understands HTTP paths, headers, and cookies, enabling application-aware routing at the cost of more processing and complexity.",
          "references": [
            {
              "label": "AWS load balancing",
              "url": "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html"
            }
          ],
          "visual": "load-balancing",
          "focus": "lb"
        },
        {
          "category": "General",
          "question": "When use database replication and how handle failover?",
          "answer": "Use replicas for read scaling and availability, but make replication lag explicit. Failover requires health detection, fencing, promotion, client reconfiguration, split-brain prevention, and rehearsed recovery.",
          "references": [
            {
              "label": "PostgreSQL replication",
              "url": "https://www.postgresql.org/docs/current/high-availability.html"
            }
          ],
          "visual": "replication-failover",
          "focus": "primary"
        },
        {
          "category": "General",
          "question": "How choose a shard key?",
          "answer": "Choose a key that matches dominant queries, distributes load evenly, minimizes cross-shard transactions, and avoids hotspots. A bad shard key is expensive because re-sharding requires data movement and operational coordination.",
          "references": [
            {
              "label": "MongoDB shard keys",
              "url": "https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/"
            }
          ],
          "visual": "sharding-consistent-hashing",
          "focus": "router"
        },
        {
          "category": "General",
          "question": "How generate unique IDs in distributed systems?",
          "answer": "Use UUIDs for decentralized uniqueness, database ranges for ordered allocation, or time-based IDs such as Snowflake when rough ordering and distributed generation matter. Address clock skew, collisions, predictability, and index locality.",
          "references": [
            {
              "label": "UUID RFC",
              "url": "https://datatracker.ietf.org/doc/html/rfc9562"
            },
            {
              "label": "Snowflake",
              "url": "https://github.com/twitter-archive/snowflake"
            }
          ],
          "visual": "unique-ids",
          "focus": "ids"
        },
        {
          "category": "General",
          "question": "How does consensus elect a leader safely?",
          "answer": "Nodes elect a leader for a term, the leader orders operations into a replicated log, and a quorum must acknowledge committed entries. Majority intersection and fencing prevent competing leaders from committing conflicting writes.",
          "references": [
            {
              "label": "Raft paper",
              "url": "https://raft.github.io/raft.pdf"
            }
          ],
          "visual": "consensus-leaders",
          "focus": "leader"
        },
        {
          "category": "General",
          "question": "At-least-once vs exactly-once delivery?",
          "answer": "At-least-once can duplicate deliveries, so consumers need idempotency or deduplication. Exactly-once effects require transactional coordination or carefully scoped stream processing semantics; the channel alone rarely makes business effects exactly once.",
          "references": [
            {
              "label": "Kafka semantics",
              "url": "https://kafka.apache.org/documentation/#semantics"
            }
          ],
          "visual": "message-queues-events",
          "focus": "queue"
        },
        {
          "category": "General",
          "question": "WebSockets vs SSE vs polling?",
          "answer": "WebSockets are bidirectional persistent connections, SSE is efficient server-to-client streaming over HTTP, and polling is simpler but adds latency and load. Choose based on interaction direction, infrastructure support, scale, and reconnect semantics.",
          "references": [
            {
              "label": "WebSockets RFC",
              "url": "https://datatracker.ietf.org/doc/html/rfc6455"
            },
            {
              "label": "SSE specification",
              "url": "https://html.spec.whatwg.org/multipage/server-sent-events.html"
            }
          ],
          "visual": "realtime-updates",
          "focus": "gw1"
        },
        {
          "category": "General",
          "question": "How design a news feed?",
          "answer": "Persist posts canonically, use fan-out-on-write for normal authors, pull high-fan-out celebrity posts at read time, cache timeline candidates, apply ranking and privacy filters, paginate with cursors, and measure freshness.",
          "references": [
            {
              "label": "System design primer",
              "url": "https://github.com/donnemartin/system-design-primer"
            }
          ],
          "visual": "news-feed",
          "focus": "fanout"
        },
        {
          "category": "General",
          "question": "How define actionable observability?",
          "answer": "Start with user symptoms and SLIs, use metrics for aggregates, logs for events, traces for causal paths, and alert on SLO burn rather than noise. Incidents should produce instrumentation and system improvements.",
          "references": [
            {
              "label": "Google SRE monitoring",
              "url": "https://sre.google/sre-book/monitoring-distributed-systems/"
            }
          ],
          "visual": "observability",
          "focus": "slo"
        }
      ],
      "sections": [
        {
          "title": "Interview Framework",
          "body": "The system design interview tests your ability to reason through ambiguity, make justified trade-offs, and communicate architectural decisions clearly. Interviewers care more about *how* you think than whether you nail a specific implementation. Following a structured approach keeps you on track and shows maturity.\n\n**5-step framework:**\n\n```\n1. CLARIFY REQUIREMENTS (5 min)\n   ├── Functional: What must the system do? Core features only (no gold-plating)\n   ├── Non-functional: Scale? Latency? Availability? Consistency?\n   └── Constraints: Budget? Tech stack? Geographic regions?\n\n2. BACK-OF-ENVELOPE ESTIMATION (3 min)\n   ├── Users: DAU, MAU, concurrent users\n   ├── Traffic: reads/sec, writes/sec, read:write ratio\n   ├── Storage: object size × daily volume × retention\n   └── Bandwidth: QPS × average response size\n\n3. HIGH-LEVEL DESIGN (10 min)\n   ├── Draw boxes: clients, API gateway, services, DBs, caches\n   ├── Data flow: how does a request flow end-to-end?\n   └── APIs: list 3-5 key endpoints\n\n4. DEEP DIVE (15 min)\n   ├── Pick 2-3 critical components to detail\n   ├── Data models and schemas\n   ├── Algorithms (e.g., consistent hashing, Bloom filter)\n   └── Edge cases and failure modes\n\n5. BOTTLENECKS & SCALE (5 min)\n   ├── Where does it break at 10× scale?\n   ├── Caching opportunities\n   ├── DB sharding\n   └── Trade-offs discussed\n```\n\n**Always discuss trade-offs.** No perfect design — show you understand the implications.\n\n**Estimation numbers to know:**\n| Item | Value |\n|---|---|\n| Memory access | ~100ns |\n| SSD random read | ~100μs |\n| Network round-trip (same region) | ~500μs |\n| Disk seek | ~10ms |\n| 1MB over network | ~10ms |\n| QPS one machine can handle (simple) | ~50k-100k HTTP req/s |\n| Read from DB (indexed) | ~1ms |"
        },
        {
          "title": "Availability, SLA, SLO, SLI",
          "body": "Availability is not just uptime — it's the percentage of time a system correctly serves requests. A site can be \"up\" but returning 500 errors and still violate its SLA. The SLA/SLO/SLI hierarchy is how organizations formalize availability commitments: the SLA is the external promise, the SLO is the internal target (tighter, to leave a buffer), and the SLI is the actual measured reality.\n\n| Term | Definition |\n|---|---|\n| **SLA** (Service Level Agreement) | Legal/contractual commitment to customers (e.g., 99.9% uptime) |\n| **SLO** (Service Level Objective) | Internal target, stricter than SLA (e.g., 99.95% internally to have buffer) |\n| **SLI** (Service Level Indicator) | Actual measured metric (e.g., percentage of successful requests over 30 days) |\n| **Error Budget** | 1 - SLO = how much \"badness\" is allowed. 99.9% SLO = 8.76 hours/year error budget |\n\n| Nines | Downtime/Year | Downtime/Month | Downtime/Week |\n|---|---|---|---|\n| 99% (two 9s) | 3.65 days | 7.31 hours | 1.68 hours |\n| 99.9% (three 9s) | 8.76 hours | 43.83 min | 10.08 min |\n| 99.99% (four 9s) | 52.60 min | 4.38 min | 1.01 min |\n| 99.999% (five 9s) | 5.26 min | 26.30 sec | 6.05 sec |\n\n**Achieving high availability:**\n- Redundancy: active-active (both serve traffic) or active-passive (standby)\n- Health checks + automatic failover\n- Multi-AZ / multi-region deployment\n- Circuit breakers to isolate failures\n- Graceful degradation (serve cached/stale data vs complete failure)"
        },
        {
          "title": "Scalability",
          "body": "Scalability is about growing capacity without redesigning the system. Vertical scaling has a hard ceiling (the biggest machine available), while horizontal scaling requires the application to be stateless — any server can handle any request. The diagram below shows the canonical pattern: a load balancer distributing requests to N identical API instances that all share the same external state (DB and cache).\n\n### Horizontal vs Vertical Scaling\n\n| | Vertical (Scale-Up) | Horizontal (Scale-Out) |\n|---|---|---|\n| Approach | Bigger machine (more CPU, RAM, SSD) | More machines |\n| Limit | Hardware ceiling (~hundreds of cores) | Practically unlimited |\n| Cost | Non-linear — very expensive at top end | Linear with commodity hardware |\n| Failure mode | Single point of failure | Fault tolerant |\n| Complexity | Simple (no code changes) | Requires statelessness, LB, distributed state |\n| Best for | Databases, stateful services | Stateless web/API services |\n\n**Making services horizontally scalable:**\n1. **Stateless** — no local session data. Store sessions in Redis.\n2. **Shared nothing** — each instance reads/writes from same external stores (DB, cache).\n3. **Externalized config** — no hardcoded IPs or env-specific code.\n\n```mermaid\nflowchart LR\n    LB[Load Balancer] --> S1[API Instance 1]\n    LB --> S2[API Instance 2]\n    LB --> S3[API Instance 3]\n    S1 & S2 & S3 --> DB[(Database)]\n    S1 & S2 & S3 --> Cache[(Redis)]\n```"
        },
        {
          "title": "CAP Theorem & PACELC",
          "body": "CAP theorem states that no distributed system can simultaneously guarantee all three properties — and since network partitions are a reality (not a theoretical concern), every system must choose its behavior *when a partition occurs*: either stop responding (CP) or continue with potentially stale data (AP). PACELC adds the insight that even without a partition, there's a trade-off between consistency and latency — stronger consistency requires more coordination rounds between nodes, which adds latency.\n\n**CAP:** A distributed system can guarantee at most 2 of 3: **Consistency, Availability, Partition Tolerance**.\n\nSince network partitions are unavoidable, real systems choose between **CP** or **AP**:\n\n| | CP Systems | AP Systems |\n|---|---|---|\n| Examples | Zookeeper, etcd, HBase, MongoDB (default) | Cassandra, DynamoDB, CouchDB |\n| Partition behavior | Return error (consistent but unavailable) | Return possibly stale data (available but inconsistent) |\n| Use case | Leader election, config, financial | Shopping carts, social feeds, DNS |\n\n**PACELC** extends CAP: even without partitions, there's a trade-off between **Latency (L)** and **Consistency (C)**:\n- DynamoDB: PA/EL (available + low latency)\n- Spanner: PC/EC (consistent at the cost of latency)\n\n**Consistency models (weakest to strongest):**\n- **Eventual consistency** — replicas converge given no new writes\n- **Monotonic reads** — never see older data than you've seen before\n- **Read-your-writes** — you always see your own writes\n- **Causal consistency** — causally related operations seen in order\n- **Linearizability** — strongest; operations appear instantaneous; real-time ordered"
        },
        {
          "title": "Load Balancing",
          "body": "A load balancer distributes incoming traffic across multiple backend instances. It's the first point of contact after DNS resolution and is responsible for health-checking backends, removing unhealthy instances from rotation, and applying routing policies. L4 balancers operate at the TCP level (fast, no HTTP awareness), while L7 balancers understand HTTP — enabling path-based routing, header inspection, and SSL offloading.\n\n**Algorithms:**\n\n| Algorithm | Description | Use case |\n|---|---|---|\n| Round Robin | Cycle through servers in order | Homogeneous servers |\n| Weighted Round Robin | More requests to more powerful servers | Heterogeneous servers |\n| Least Connections | Route to server with fewest active connections | Long-lived connections |\n| IP Hash | Hash client IP → always route to same server | Session stickiness |\n| Least Response Time | Route to fastest-responding server | Latency-sensitive |\n| Random | Pick randomly | Simple, works well at scale |\n\n**Layers:**\n- **L4 (Transport):** Load balance TCP/UDP — fast, no HTTP awareness (AWS NLB)\n- **L7 (Application):** Load balance HTTP — content-based routing, SSL termination, WAF (AWS ALB, Nginx)\n\n**Health checks:** active (LB pings `/health`) or passive (monitor for failures). Unhealthy instances removed from rotation."
        },
        {
          "title": "Caching Strategies",
          "body": "Caching is the single most impactful optimization in most systems. The fundamental insight: a cache hit costs microseconds, a database read costs milliseconds — a 1000× difference. The choice of strategy determines when data enters the cache (on read vs on write), how fresh it is, and what happens on failures. Cache-aside is the most common because it only caches data that's actually requested and keeps the application in control.\n\n```mermaid\nflowchart LR\n    App --> Cache[(Cache\\nRedis)]\n    Cache -->|miss| DB[(Database)]\n    DB --> Cache\n    Cache --> App\n```\n\n### Cache-Aside (Lazy Loading) — Most Common\n```\nRead: Check cache → if miss: load from DB → store in cache → return\nWrite: Update DB → invalidate cache (or update cache)\n```\n```java\npublic Product getProduct(Long id) {\n    return cache.get(id, () -> db.findById(id)); // Spring @Cacheable does this\n}\n```\n**Pros:** only caches data that's actually requested. **Cons:** cache miss = extra latency; stale data possible.\n\n### Write-Through\nWrite to cache AND DB synchronously. Cache always up-to-date.  \n**Pros:** no stale reads. **Cons:** write latency, data not yet requested wastes cache space.\n\n### Write-Behind (Write-Back)\nWrite to cache; async flush to DB. Fast writes.  \n**Pros:** very fast writes. **Cons:** risk data loss if cache dies before flush.\n\n### Read-Through\nCache sits in front; fetches from DB on miss transparently.  \n**Pros:** simple app code. **Cons:** cold start problem.\n\n### Cache Eviction Policies\n| Policy | Description |\n|---|---|\n| LRU (default) | Evict least recently used |\n| LFU | Evict least frequently used |\n| TTL | Time-based expiration |\n| FIFO | Evict oldest inserted |\n\n**Cache stampede prevention:** when a cache key expires, N threads all hit DB simultaneously.\n```java\n// Probabilistic early expiration or mutex-based prevention\nString cached = redis.get(key);\nif (cached == null) {\n    if (redis.setnx(\"lock:\" + key, \"1\", 5, SECONDS)) { // only one thread re-fills\n        try {\n            String value = db.fetch(key);\n            redis.setex(key, 3600, value);\n        } finally { redis.del(\"lock:\" + key); }\n    } else {\n        Thread.sleep(50); // brief wait, then retry\n        return redis.get(key);\n    }\n}\n```\n\n**CDN caching:** static assets (images, JS, CSS) cached at edge locations closest to user. Reduces latency and origin load."
        },
        {
          "title": "Database Sharding & Replication",
          "body": "A single database node has finite read and write capacity. Replication solves read scalability by having multiple copies serve reads — but all writes still go to one primary. Sharding (also called horizontal partitioning) solves write scalability by splitting data across multiple independent nodes, each owning a slice of the dataset. Both techniques are often combined: each shard has its own replica set.\n\n### Replication (read scalability + high availability)\n\n```mermaid\nflowchart LR\n    W[Write] --> Primary[(Primary DB)]\n    Primary -->|async/sync replication| R1[(Replica 1)]\n    Primary --> R2[(Replica 2)]\n    R[Read] --> R1\n    R --> R2\n```\n\n- **Sync replication:** write confirmed after at least one replica acknowledges → zero data loss, higher write latency\n- **Async replication:** write confirmed immediately → lower latency, possible replication lag\n\n### Sharding (write scalability)\n\nPartition data across multiple DB nodes by a **shard key**.\n\n```mermaid\nflowchart TD\n    App --> Router[Shard Router]\n    Router -->|user_id % 3 = 0| S0[(Shard 0\\nusers 0-33%)]\n    Router -->|user_id % 3 = 1| S1[(Shard 1\\nusers 34-66%)]\n    Router -->|user_id % 3 = 2| S2[(Shard 2\\nusers 67-100%)]\n```\n\n**Sharding strategies:**\n| Strategy | Description | Pros/Cons |\n|---|---|---|\n| Range sharding | `user_id 0-999 → Shard 0` | Simple; can hotspot if data not uniform |\n| Hash sharding | `hash(key) % N` | Even distribution; no range queries |\n| Directory/Lookup | Mapping table: key → shard | Flexible; lookup table is bottleneck |\n| Geo sharding | Route by geography | Low latency for regional data |\n\n**Sharding challenges:**\n- Cross-shard joins — expensive/impossible\n- Distributed transactions — complex\n- Rebalancing when adding shards — requires data migration\n- Non-uniform key distribution → hotspots"
        },
        {
          "title": "Consistent Hashing",
          "body": "With naive modulo hashing (`hash(key) % N`), adding or removing one node forces almost all keys to be remapped — an expensive reshuffling of data. Consistent hashing places both nodes and keys on a conceptual ring (0 to 2³²). Each key maps to the first node encountered clockwise from its position. Adding a node only takes keys from its immediate predecessor; removing a node only moves its keys to its successor. This limits remapping to approximately 1/N of the data.\n\nMinimizes remapping when nodes are added/removed (vs modulo hashing where `hash % N` remaps almost everything).\n\n```\nRing: 0 ────────────────── 2^32-1\n             S1    S2    S3\n              ↑     ↑     ↑   (servers on ring)\n      K1   K2    K3   K4     (keys map to next server clockwise)\n```\n\nAdding a server: only the keys between it and its predecessor remap (1/N keys on average).  \nRemoving a server: only its keys move to successor.\n\n**Virtual nodes:** each server gets multiple positions on the ring → better load distribution.\n\nUsed in: Cassandra, DynamoDB, Riak, CDN routing."
        },
        {
          "title": "Designing a Queryable RESTful API",
          "body": "Designing a queryable API goes beyond CRUD. The API needs to be expressive enough for clients to filter, sort, and paginate large datasets without overloading the backend. The key principle is that URL structure communicates *resource relationships*, while query parameters communicate *view preferences* (which subset, in what order, how many). A consistent response envelope makes it trivial for clients to handle pagination generically. RFC 7807 error format gives clients machine-readable error information for proper handling.\n\n**My approach when designing a queryable REST API:**\n\n### 1. Resource-Oriented URL Design\n```\nGET    /api/v1/orders              → list orders (paginated)\nGET    /api/v1/orders/{id}         → get single order\nPOST   /api/v1/orders              → create order\nPUT    /api/v1/orders/{id}         → full update\nPATCH  /api/v1/orders/{id}         → partial update\nDELETE /api/v1/orders/{id}         → delete order\nGET    /api/v1/orders/{id}/items   → sub-resources\n```\n- Nouns, not verbs. Resources, not actions.\n- Plural names (`/orders` not `/order`)\n- Hierarchical for sub-resources\n\n### 2. Filtering, Sorting, Pagination — Query Parameters\n\n```\nGET /api/v1/orders?\n    status=PENDING                 → filter\n    &customerId=42                 → filter\n    &totalMin=100&totalMax=1000    → range filter\n    &createdAfter=2024-01-01       → date filter\n    &sort=createdAt,desc           → sort (field,direction)\n    &page=0&size=20                → pagination (0-indexed)\n    &fields=id,status,total        → sparse fieldsets\n```\n\n**Never return unbounded lists.** Always paginate with a reasonable default and max limit.\n\n### 3. Response Envelope (Consistent Structure)\n\n```json\n{\n  \"data\": [\n    { \"id\": 1, \"status\": \"PENDING\", \"total\": 150.00 }\n  ],\n  \"meta\": {\n    \"page\": 0,\n    \"size\": 20,\n    \"totalElements\": 150,\n    \"totalPages\": 8\n  },\n  \"links\": {\n    \"self\": \"/api/v1/orders?page=0&size=20\",\n    \"next\": \"/api/v1/orders?page=1&size=20\",\n    \"prev\": null\n  }\n}\n```\n\n### 4. Error Responses — RFC 7807 Problem Details\n```json\n{\n  \"type\": \"https://api.company.com/errors/validation-error\",\n  \"status\": 400,\n  \"title\": \"Validation Error\",\n  \"detail\": \"order.items must not be empty\",\n  \"traceId\": \"abc-123-def\",\n  \"timestamp\": \"2024-01-15T10:30:00Z\",\n  \"errors\": [\n    { \"field\": \"items\", \"message\": \"must not be empty\" }\n  ]\n}\n```\n\n### 5. Versioning Strategy\n\n- **URL versioning:** `/api/v1/orders` — most common, explicit, easy to route\n- **Header versioning:** `Accept: application/vnd.company.v1+json` — clean URLs, harder to test in browser\n- **Query param:** `/api/orders?version=1` — messy\n\n**Breaking vs non-breaking changes:**\n- Non-breaking (safe): add optional field, add new endpoint, expand enum\n- Breaking (new version): remove field, rename field, change type, change semantics\n\n### 6. Performance for Queryable APIs\n\n```mermaid\nflowchart LR\n    Client -->|GET /orders?status=PENDING| GW[API Gateway\\nRate limit\\nAuth]\n    GW --> API[Order Service]\n    API -->|check| Cache[(Redis\\nTTL-based cache)]\n    Cache -->|miss| DB[(PostgreSQL)]\n    DB -->|indexed scan| API\n    API --> Client\n```\n\n- **DB indexes on all filterable fields**: `status`, `customerId`, `createdAt`, composite indexes for common filter combos\n- **Redis caching** for popular queries (short TTL + invalidation on write)\n- **Projections** — SELECT only needed columns (avoid `SELECT *`)\n- **Cursor-based pagination** for large datasets (avoids `OFFSET N` performance degradation)\n- **Rate limiting** per API key\n- **ETags** for conditional GET (304 Not Modified)\n\n### 7. Spring Boot Implementation\n\n```java\n@RestController\n@RequestMapping(\"/api/v1/orders\")\npublic class OrderController {\n    @GetMapping\n    public ResponseEntity<Page<OrderResponse>> list(\n            @RequestParam(required = false) OrderStatus status,\n            @RequestParam(required = false) Long customerId,\n            @RequestParam(required = false) @DateTimeFormat(iso = ISO.DATE) LocalDate createdAfter,\n            @RequestParam(defaultValue = \"0\") int page,\n            @RequestParam(defaultValue = \"20\") @Max(100) int size,\n            @RequestParam(defaultValue = \"createdAt,desc\") String sort) {\n\n        Sort sortSpec = parseSortParam(sort);\n        Pageable pageable = PageRequest.of(page, size, sortSpec);\n\n        Specification<Order> spec = Specification.where(null);\n        if (status != null) spec = spec.and(OrderSpecs.hasStatus(status));\n        if (customerId != null) spec = spec.and(OrderSpecs.hasCustomer(customerId));\n        if (createdAfter != null) spec = spec.and(OrderSpecs.createdAfter(createdAfter));\n\n        return ResponseEntity.ok(orderRepo.findAll(spec, pageable).map(orderMapper::toResponse));\n    }\n}\n```"
        },
        {
          "title": "Design: URL Shortener",
          "body": "A URL shortener maps a long URL to a unique short code (e.g., `sho.rt/abc123`). The write path stores the mapping; the read path is a simple lookup followed by an HTTP redirect. Because redirects vastly outnumber writes (read-heavy system), caching hot codes in Redis is critical. The short code is not derived from the URL itself (hashes risk collisions) — instead it's generated from an auto-incremented ID encoded in base62.\n\n**Requirements:** shorten URLs, redirect short URLs, analytics (optional). 100M URLs/day.\n\n```mermaid\nflowchart TD\n    subgraph Write[\"Write Path (POST /shorten)\"]\n        C1[Client] -->|\"POST /shorten {longUrl}\"| API1[API Service]\n        API1 -->|\"generate shortCode (base62 ID)\"| GEN[ID Generator]\n        API1 -->|\"store shortCode → longUrl\"| DB[(Key-Value DB\\nDynamoDB / Redis)]\n        API1 -->|\"return shortCode\"| C1\n    end\n\n    subgraph Read[\"Read Path (GET /abc123)\"]\n        C2[Browser] -->|\"GET /abc123\"| API2[API Service]\n        API2 -->|\"lookup shortCode\"| Cache[(Redis Cache\\nhot codes)]\n        Cache -->|\"miss: fallback\"| DB\n        API2 -->|\"HTTP 302 Redirect to longUrl\"| C2\n    end\n```\n\n**Key design decisions:**\n\n1. **Short code generation:** base62 encoding of auto-incremented ID or random 7 chars\n   - `hash(url)` → collision risk → not ideal\n   - `ID → base62(ID)` → predictable, monotonically increasing\n   - Random 7 chars (62^7 ≈ 3.5 trillion) → collision-free at scale\n2. **301 vs 302 redirect:** 301 (permanent — browser caches, fewer server hits) vs 302 (temporary — every click hits server, enables analytics)\n3. **Storage:** ~500 bytes per mapping × 100M/day × 365 days ≈ ~18 TB/year. Use KV store (DynamoDB, Redis) — simple GET/PUT with key = shortCode.\n4. **Read optimization:** cache hot short codes in Redis (80% of traffic hits 20% of codes). TTL = hours to days.\n5. **Analytics:** async pipeline — write click events to Kafka → aggregate in ClickHouse / BigQuery."
        },
        {
          "title": "Design: Rate Limiter",
          "body": "A rate limiter protects backend services from being overwhelmed by too many requests — whether from abusive clients, runaway scripts, or DDoS traffic. It sits at the API gateway or as middleware and decisions must be made in microseconds (before the request is forwarded). Because there are multiple gateway instances, counters must be shared — Redis is the standard choice since its atomic operations (`INCR`, `SETNX`, Lua scripts) prevent race conditions between instances.\n\n**Goal:** limit requests per user/IP/API key to protect backend.\n\n**Algorithms:**\n\n| Algorithm | Allows Bursts? | Memory | Accuracy |\n|---|---|---|---|\n| Token Bucket | Yes | Low | Good |\n| Leaky Bucket | No (smoothed) | Low | Good |\n| Fixed Window Counter | Yes (at boundaries) | Very low | Approximate |\n| Sliding Window Log | No | High | Exact |\n| Sliding Window Counter | Partially | Low | Good |\n\n```mermaid\nflowchart LR\n    Client -->|Request + API key| LB[Load Balancer]\n    LB --> RL[Rate Limiter\\nmiddleware]\n    RL -->|check/decrement| Redis[(Redis\\nAtomic counters)]\n    Redis -->|allowed| Service[Backend Service]\n    Redis -->|429 Too Many Requests| Client\n```\n\n**Token Bucket in Redis (atomic Lua script):**\n```lua\n-- Arguments: key, capacity, refill_rate, cost\nlocal tokens = tonumber(redis.call('GET', KEYS[1])) or ARGV[1]\nlocal now = tonumber(ARGV[2])\n-- refill tokens based on elapsed time\ntokens = math.min(ARGV[1], tokens + (now - last_time) * ARGV[2])\nif tokens >= ARGV[3] then\n    tokens = tokens - ARGV[3]\n    redis.call('SET', KEYS[1], tokens)\n    return 1  -- allowed\nelse\n    return 0  -- rejected\nend\n```\n\n**Distributed rate limiting:** all gateway instances share Redis counters → consistent limits across nodes."
        },
        {
          "title": "Design: Notification System",
          "body": "A notification system decouples the triggering event from the actual delivery. The producing service simply publishes to a Kafka topic; worker consumers handle routing and delivery per channel. This design absorbs traffic spikes (Kafka buffers), allows independent scaling per channel (push workers vs email workers), and ensures at-least-once delivery with retries. Each channel has its own rate limits, throttling rules, and third-party SLAs.\n\n**Types:** push (mobile), email, SMS, in-app. Scale: 10M notifications/day.\n\n```mermaid\nflowchart TD\n    API[Notification API] -->|publish| Kafka[(Kafka\\nnotifications topic)]\n    Kafka --> Worker[Notification Workers\\nConsumer Group]\n    Worker -->|route by type| Push[APNs / FCM\\nPush Service]\n    Worker --> Email[SMTP / SendGrid]\n    Worker --> SMS[Twilio / SNS]\n    Worker --> DB[(DB\\nnotification log)]\n```\n\n**Key considerations:**\n- **Priority queues:** critical alerts vs marketing (separate Kafka topics/partitions)\n- **Deduplication:** idempotency key prevents sending same notification twice\n- **Rate limiting per user:** max 3 SMS/hour per user\n- **Retry with backoff:** failed deliveries retry with exponential backoff\n- **Dead letter queue:** after N retries, move to DLQ for manual inspection\n- **User preferences:** respect opt-out, do-not-disturb hours, channel preference"
        },
        {
          "title": "Design: Chat System",
          "body": "A chat system is fundamentally a real-time message routing problem. WebSocket provides bidirectional, persistent connections so the server can push messages without the client polling. The challenge is that sender and receiver may be connected to *different* WebSocket servers — Kafka acts as the message bus between them. For persistence, Cassandra is ideal because messages are always appended (never updated), queried by conversation + time (perfectly mapped to partition key + clustering key), and write throughput is enormous.\n\n**Requirements:** 1-to-1 and group chat, online status, message history.\n\n```mermaid\nflowchart TD\n    Client -->|WebSocket| WSS[WebSocket Server]\n    Client2 -->|WebSocket| WSS2[WebSocket Server]\n    WSS -->|publish| Kafka[(Kafka)]\n    Kafka --> WSS2\n    WSS -->|store| MsgDB[(Message DB\\nCassandra)]\n    WSS -->|update presence| Cache[(Redis\\nOnline Status)]\n```\n\n**Key design decisions:**\n1. **WebSocket** for real-time; fallback to long polling\n2. **Message delivery:** publisher → Kafka → subscriber's server → WebSocket\n3. **Message storage:** Cassandra for write-heavy time-series (messages by conversation + time)\n4. **Online status:** Redis with TTL (heartbeat every 5s updates TTL)\n5. **Message ordering:** Snowflake ID (timestamp + machine ID + sequence) — time-sortable, globally unique\n6. **Group chat fan-out:** for large groups (>1000 members), don't fan-out at send time — pull on read\n7. **Read receipts:** separate event stream, async\n8. **End-to-end encryption:** keys managed on client, server never has plaintext"
        },
        {
          "title": "Design: News Feed",
          "body": "A news feed is a read-heavy timeline problem. The write path must remain simple and durable, while the read path needs low latency, ranking, privacy filtering, and pagination. The central architectural trade-off is **fan-out-on-write** versus **fan-out-on-read**.\n\n```mermaid\nflowchart TD\n    Author -->|create post| PostAPI[Post API]\n    PostAPI --> PostDB[(Post Store)]\n    PostAPI --> Fanout[Fanout Workers]\n    Fanout --> FeedCache[(Feed Cache)]\n    Reader --> FeedAPI[Feed API]\n    FeedAPI --> FeedCache\n    FeedAPI --> Rank[Ranking Service]\n    Rank --> FeedAPI\n```\n\n**Key design decisions:**\n1. **Canonical post store:** persists author, content, visibility, media references, and creation time.\n2. **Fan-out-on-write:** normal authors push post references into follower timeline caches; reads become fast.\n3. **Fan-out-on-read:** celebrity authors with millions of followers are pulled and merged at read time.\n4. **Ranking:** feed candidates are scored/filtered close to read time so ranking logic can evolve without rewriting timelines.\n5. **Pagination:** use opaque cursors based on timestamp/score, not offset pagination over changing feeds.\n6. **Freshness:** measure fan-out lag, cache hit ratio, ranking latency, and time-to-visible post."
        },
        {
          "title": "System Design Lab Scenario Index",
          "body": "The interactive System Design Lab expands the canonical notes into progressive architecture scenarios. Current scenario families:\n\n- request lifecycle and latency decomposition\n- scaling request path and load balancing\n- caching and CDN behavior\n- replication, failover, sharding, and consistent hashing\n- unique ID generation and consensus\n- queues, events, realtime updates, and observability\n- URL shortener, rate limiter, notification system, chat system, and news feed\n\nEach lab scenario includes a progressive diagram, interview briefing, answer preview, execution checklist, scenario-specific Archify reference, and Excalidraw whiteboard practice."
        }
      ],
      "references": [
        {
          "label": "AWS architecture center",
          "url": "https://aws.amazon.com/architecture/"
        },
        {
          "label": "Google SRE",
          "url": "https://sre.google/sre-book/service-level-objectives/"
        },
        {
          "label": "CAP theorem paper",
          "url": "https://www.comp.nus.edu.sg/~gilbert/pubs/BrewersConjecture-SigAct.pdf"
        },
        {
          "label": "AWS reliability pillar",
          "url": "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html"
        },
        {
          "label": "AWS caching patterns",
          "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/caching.html"
        },
        {
          "label": "Consistent hashing paper",
          "url": "https://people.eecs.berkeley.edu/~sylvia/papers/consistenthashing.pdf"
        },
        {
          "label": "System design primer",
          "url": "https://github.com/donnemartin/system-design-primer"
        },
        {
          "label": "Redis rate limiting",
          "url": "https://redis.io/learn/develop/java/spring/rate-limiting"
        },
        {
          "label": "AWS SQS",
          "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html"
        },
        {
          "label": "WebSockets RFC",
          "url": "https://datatracker.ietf.org/doc/html/rfc6455"
        },
        {
          "label": "Kafka design",
          "url": "https://kafka.apache.org/documentation/#design"
        },
        {
          "label": "Google SRE monitoring",
          "url": "https://sre.google/sre-book/monitoring-distributed-systems/"
        },
        {
          "label": "AWS load balancing",
          "url": "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html"
        },
        {
          "label": "PostgreSQL replication",
          "url": "https://www.postgresql.org/docs/current/high-availability.html"
        },
        {
          "label": "MongoDB shard keys",
          "url": "https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/"
        },
        {
          "label": "UUID RFC",
          "url": "https://datatracker.ietf.org/doc/html/rfc9562"
        },
        {
          "label": "Snowflake",
          "url": "https://github.com/twitter-archive/snowflake"
        },
        {
          "label": "Raft paper",
          "url": "https://raft.github.io/raft.pdf"
        },
        {
          "label": "Kafka semantics",
          "url": "https://kafka.apache.org/documentation/#semantics"
        },
        {
          "label": "SSE specification",
          "url": "https://html.spec.whatwg.org/multipage/server-sent-events.html"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "System Design visual model",
          "diagram": "../diagrams/system-design-scaling-path.html",
          "nodes": [
            {
              "id": "users",
              "label": "Users",
              "sublabel": "global traffic",
              "explanation": "Users generate read and write traffic that must be absorbed without overloading one node.",
              "type": "external"
            },
            {
              "id": "edge",
              "label": "DNS + CDN",
              "sublabel": "edge caching",
              "explanation": "DNS routes users and CDN caches static or cacheable responses near them.",
              "type": "cloud"
            },
            {
              "id": "lb",
              "label": "Load Balancer",
              "sublabel": "health-aware routing",
              "explanation": "The load balancer distributes traffic across healthy stateless instances.",
              "type": "security"
            },
            {
              "id": "api",
              "label": "Stateless APIs",
              "sublabel": "horizontal scaling",
              "explanation": "Stateless services can scale horizontally because no request depends on local instance state.",
              "type": "backend"
            },
            {
              "id": "cache",
              "label": "Redis Cache",
              "sublabel": "hot reads + rate limits",
              "explanation": "Cache absorbs repeated reads and shared ephemeral state.",
              "type": "database"
            },
            {
              "id": "db",
              "label": "Primary DB",
              "sublabel": "writes + reads",
              "explanation": "The primary database owns durable writes; replicas can offload reads.",
              "type": "database"
            },
            {
              "id": "queue",
              "label": "Queue / Stream",
              "sublabel": "async work",
              "explanation": "Queues absorb spikes and move expensive work to asynchronous workers.",
              "type": "messagebus"
            }
          ]
        },
        {
          "id": "scaling-path",
          "title": "Scaling Request Path",
          "diagram": "../diagrams/system-design-lab-scaling-path.html",
          "nodes": [
            {
              "id": "users",
              "label": "Users",
              "sublabel": "global traffic",
              "explanation": "Start with traffic, latency, availability, consistency, geography, and data-growth requirements. A single client-to-service path is the baseline, not the final answer.",
              "type": "external"
            },
            {
              "id": "edge",
              "label": "DNS + CDN",
              "sublabel": "edge cache",
              "explanation": "Terminate at DNS/CDN, route through a health-aware load balancer, and scale stateless API replicas horizontally. Move mutable state out of instances.",
              "type": "cloud"
            },
            {
              "id": "lb",
              "label": "Load Balancer",
              "sublabel": "health-aware",
              "explanation": "Terminate at DNS/CDN, route through a health-aware load balancer, and scale stateless API replicas horizontally. Move mutable state out of instances.",
              "type": "backend"
            },
            {
              "id": "api1",
              "label": "API A",
              "sublabel": "stateless",
              "explanation": "Terminate at DNS/CDN, route through a health-aware load balancer, and scale stateless API replicas horizontally. Move mutable state out of instances.",
              "type": "backend"
            },
            {
              "id": "api2",
              "label": "API B",
              "sublabel": "stateless",
              "explanation": "Terminate at DNS/CDN, route through a health-aware load balancer, and scale stateless API replicas horizontally. Move mutable state out of instances.",
              "type": "backend"
            },
            {
              "id": "cache",
              "label": "Redis Cache",
              "sublabel": "hot reads",
              "explanation": "Use cache-aside or write-through caching for hot reads. Keep the primary as the write authority and discuss invalidation, staleness, hot keys, and failure behavior.",
              "type": "database"
            },
            {
              "id": "db",
              "label": "Primary DB",
              "sublabel": "writes",
              "explanation": "Use cache-aside or write-through caching for hot reads. Keep the primary as the write authority and discuss invalidation, staleness, hot keys, and failure behavior.",
              "type": "database"
            },
            {
              "id": "replica",
              "label": "Read Replica",
              "sublabel": "read scaling",
              "explanation": "Use replicas for read scaling when lag is acceptable. Offload expensive or non-interactive work through queues and workers with backpressure.",
              "type": "database"
            },
            {
              "id": "queue",
              "label": "Queue / Stream",
              "sublabel": "backpressure",
              "explanation": "Use replicas for read scaling when lag is acceptable. Offload expensive or non-interactive work through queues and workers with backpressure.",
              "type": "messagebus"
            },
            {
              "id": "workers",
              "label": "Workers",
              "sublabel": "async jobs",
              "explanation": "Use replicas for read scaling when lag is acceptable. Offload expensive or non-interactive work through queues and workers with backpressure.",
              "type": "backend"
            },
            {
              "id": "obs",
              "label": "Observability",
              "sublabel": "SLIs + traces",
              "explanation": "Add SLIs, tracing, alerting, capacity metrics, progressive delivery, rollback, and load testing. Senior designs end with evidence and failure analysis.",
              "type": "cloud"
            },
            {
              "id": "deploy",
              "label": "Progressive Delivery",
              "sublabel": "canary + rollback",
              "explanation": "Add SLIs, tracing, alerting, capacity metrics, progressive delivery, rollback, and load testing. Senior designs end with evidence and failure analysis.",
              "type": "backend"
            }
          ]
        },
        {
          "id": "caching-cdn",
          "title": "Caching and CDN",
          "diagram": "../diagrams/system-design-lab-caching-cdn.html",
          "nodes": [
            {
              "id": "users",
              "label": "Users",
              "sublabel": "global readers",
              "explanation": "Measure read/write ratio, object size, freshness tolerance, personalization, and geographic distribution before choosing cache layers.",
              "type": "external"
            },
            {
              "id": "cdn",
              "label": "CDN Edge",
              "sublabel": "static/cacheable",
              "explanation": "A CDN serves static or cacheable responses close to users and reduces origin bandwidth. Dynamic or private responses need careful cache keys and headers.",
              "type": "cloud"
            },
            {
              "id": "lb",
              "label": "Load Balancer",
              "sublabel": "origin entry",
              "explanation": "A CDN serves static or cacheable responses close to users and reduces origin bandwidth. Dynamic or private responses need careful cache keys and headers.",
              "type": "backend"
            },
            {
              "id": "api",
              "label": "API Service",
              "sublabel": "read path",
              "explanation": "The application checks cache first, reads the database on miss, then populates cache. This is simple and resilient but can serve stale data.",
              "type": "backend"
            },
            {
              "id": "cache",
              "label": "Redis Cache",
              "sublabel": "hot objects",
              "explanation": "The application checks cache first, reads the database on miss, then populates cache. This is simple and resilient but can serve stale data.",
              "type": "database"
            },
            {
              "id": "db",
              "label": "Primary DB",
              "sublabel": "source of truth",
              "explanation": "The application checks cache first, reads the database on miss, then populates cache. This is simple and resilient but can serve stale data.",
              "type": "database"
            },
            {
              "id": "writer",
              "label": "Write API",
              "sublabel": "mutation path",
              "explanation": "Write-through, write-behind, TTLs, explicit invalidation, and versioned keys offer different consistency, latency, and operational trade-offs.",
              "type": "external"
            },
            {
              "id": "inv",
              "label": "Invalidation",
              "sublabel": "TTL / purge / versions",
              "explanation": "Write-through, write-behind, TTLs, explicit invalidation, and versioned keys offer different consistency, latency, and operational trade-offs.",
              "type": "backend"
            },
            {
              "id": "hot",
              "label": "Hot-key Controls",
              "sublabel": "replication/sharding",
              "explanation": "Plan for hot keys, stampeding herd, eviction, cache node failure, replication lag, and hit-ratio latency alerting.",
              "type": "database"
            },
            {
              "id": "obs",
              "label": "Cache Metrics",
              "sublabel": "hit ratio + lag",
              "explanation": "Plan for hot keys, stampeding herd, eviction, cache node failure, replication lag, and hit-ratio latency alerting.",
              "type": "cloud"
            }
          ]
        },
        {
          "id": "sharding-consistent-hashing",
          "title": "Sharding and Consistent Hashing",
          "diagram": "../diagrams/system-design-lab-sharding-consistent-hashing.html",
          "nodes": [
            {
              "id": "clients",
              "label": "Clients",
              "sublabel": "keyed requests",
              "explanation": "Sharding adds operational complexity. Establish storage, throughput, or isolation requirements that a single replicated node cannot satisfy.",
              "type": "external"
            },
            {
              "id": "router",
              "label": "Shard Router",
              "sublabel": "key → shard",
              "explanation": "The key should match dominant access patterns, distribute load evenly, and minimize cross-shard transactions or queries.",
              "type": "database"
            },
            {
              "id": "hash",
              "label": "Hash Ring",
              "sublabel": "stable mapping",
              "explanation": "The key should match dominant access patterns, distribute load evenly, and minimize cross-shard transactions or queries.",
              "type": "backend"
            },
            {
              "id": "s1",
              "label": "Shard 1",
              "sublabel": "key range/vnodes",
              "explanation": "Consistent hashing maps keys and nodes onto a ring. Virtual nodes improve balance and reduce how much data moves when membership changes.",
              "type": "database"
            },
            {
              "id": "s2",
              "label": "Shard 2",
              "sublabel": "key range/vnodes",
              "explanation": "Consistent hashing maps keys and nodes onto a ring. Virtual nodes improve balance and reduce how much data moves when membership changes.",
              "type": "database"
            },
            {
              "id": "s3",
              "label": "Shard 3",
              "sublabel": "key range/vnodes",
              "explanation": "Consistent hashing maps keys and nodes onto a ring. Virtual nodes improve balance and reduce how much data moves when membership changes.",
              "type": "database"
            },
            {
              "id": "meta",
              "label": "Shard Metadata",
              "sublabel": "ownership/version",
              "explanation": "Range ownership, dual writes or copy-then-cutover, metadata versioning, and backfill must be designed before nodes are added or removed.",
              "type": "database"
            },
            {
              "id": "mig",
              "label": "Rebalancer",
              "sublabel": "move ranges",
              "explanation": "Range ownership, dual writes or copy-then-cutover, metadata versioning, and backfill must be designed before nodes are added or removed.",
              "type": "backend"
            },
            {
              "id": "hot",
              "label": "Hot Key",
              "sublabel": "celebrity traffic",
              "explanation": "Celebrity keys may need splitting, caching, or special isolation. Cross-shard queries require scatter/gather or a separate indexing model.",
              "type": "backend"
            },
            {
              "id": "agg",
              "label": "Cross-shard Query",
              "sublabel": "scatter/gather",
              "explanation": "Celebrity keys may need splitting, caching, or special isolation. Cross-shard queries require scatter/gather or a separate indexing model.",
              "type": "database"
            }
          ]
        },
        {
          "id": "url-shortener",
          "title": "URL Shortener",
          "diagram": "../diagrams/system-design-lab-url-shortener.html",
          "nodes": [
            {
              "id": "client",
              "label": "Client",
              "sublabel": "short link click",
              "explanation": "Define custom aliases, expiration, analytics, expected read/write ratio, redirect latency, and whether keys must be unpredictable.",
              "type": "external"
            },
            {
              "id": "cdn",
              "label": "CDN / Edge",
              "sublabel": "static assets",
              "explanation": "The read path should be simple and fast: load balancer, stateless redirect service, cache lookup, then durable mapping store on miss.",
              "type": "cloud"
            },
            {
              "id": "lb",
              "label": "Load Balancer",
              "sublabel": "redirect traffic",
              "explanation": "The read path should be simple and fast: load balancer, stateless redirect service, cache lookup, then durable mapping store on miss.",
              "type": "backend"
            },
            {
              "id": "api",
              "label": "Redirect API",
              "sublabel": "stateless",
              "explanation": "The read path should be simple and fast: load balancer, stateless redirect service, cache lookup, then durable mapping store on miss.",
              "type": "backend"
            },
            {
              "id": "cache",
              "label": "Cache",
              "sublabel": "hot mappings",
              "explanation": "Choose base62 encoding, counter/range allocation, random keys with collision checks, or a dedicated ID service. Persist canonical mappings and expiration metadata.",
              "type": "database"
            },
            {
              "id": "db",
              "label": "Mapping Store",
              "sublabel": "key → long URL",
              "explanation": "Choose base62 encoding, counter/range allocation, random keys with collision checks, or a dedicated ID service. Persist canonical mappings and expiration metadata.",
              "type": "database"
            },
            {
              "id": "ids",
              "label": "Key Generator",
              "sublabel": "base62 / range",
              "explanation": "Choose base62 encoding, counter/range allocation, random keys with collision checks, or a dedicated ID service. Persist canonical mappings and expiration metadata.",
              "type": "backend"
            },
            {
              "id": "queue",
              "label": "Event Stream",
              "sublabel": "click events",
              "explanation": "Emit click events asynchronously. Aggregate in a stream/analytics pipeline instead of writing analytical data synchronously in the redirect path.",
              "type": "messagebus"
            },
            {
              "id": "analytics",
              "label": "Analytics",
              "sublabel": "click aggregation",
              "explanation": "Emit click events asynchronously. Aggregate in a stream/analytics pipeline instead of writing analytical data synchronously in the redirect path.",
              "type": "backend"
            },
            {
              "id": "admin",
              "label": "Admin API",
              "sublabel": "create + expire",
              "explanation": "Emit click events asynchronously. Aggregate in a stream/analytics pipeline instead of writing analytical data synchronously in the redirect path.",
              "type": "backend"
            },
            {
              "id": "abuse",
              "label": "Abuse Controls",
              "sublabel": "rate + malware checks",
              "explanation": "Discuss rate limits, malware scanning, cache hot keys, database partitioning, replica lag, multi-region behavior, and safe expiration.",
              "type": "security"
            }
          ]
        },
        {
          "id": "rate-limiter",
          "title": "Distributed Rate Limiter",
          "diagram": "../diagrams/system-design-lab-rate-limiter.html",
          "nodes": [
            {
              "id": "client",
              "label": "Client",
              "sublabel": "API calls",
              "explanation": "Define whether limits apply per user, API key, IP, tenant, endpoint, cost unit, or combinations. Clarify burst and punishment semantics.",
              "type": "external"
            },
            {
              "id": "gw",
              "label": "API Gateway",
              "sublabel": "limit decision",
              "explanation": "The gateway synchronously evaluates a request before proxying it. The decision must be extremely fast and should return standard rate-limit headers.",
              "type": "backend"
            },
            {
              "id": "algo",
              "label": "Limiter Logic",
              "sublabel": "bucket / window",
              "explanation": "The gateway synchronously evaluates a request before proxying it. The decision must be extremely fast and should return standard rate-limit headers.",
              "type": "backend"
            },
            {
              "id": "redis",
              "label": "Redis",
              "sublabel": "atomic counters",
              "explanation": "Use Redis atomic operations or Lua scripts to update counters/tokens consistently across distributed limiter instances.",
              "type": "database"
            },
            {
              "id": "config",
              "label": "Policy Store",
              "sublabel": "tenant limits",
              "explanation": "Use Redis atomic operations or Lua scripts to update counters/tokens consistently across distributed limiter instances.",
              "type": "database"
            },
            {
              "id": "app",
              "label": "Backend APIs",
              "sublabel": "protected service",
              "explanation": "The gateway synchronously evaluates a request before proxying it. The decision must be extremely fast and should return standard rate-limit headers.",
              "type": "backend"
            },
            {
              "id": "obs",
              "label": "Telemetry",
              "sublabel": "deny/allow metrics",
              "explanation": "Decide fail-open versus fail-closed, handle clock skew, avoid unbounded memory, expose metrics, and test thundering-herd behavior.",
              "type": "cloud"
            },
            {
              "id": "backup",
              "label": "Fallback Policy",
              "sublabel": "fail open/closed",
              "explanation": "Decide fail-open versus fail-closed, handle clock skew, avoid unbounded memory, expose metrics, and test thundering-herd behavior.",
              "type": "database"
            }
          ]
        },
        {
          "id": "notification-system",
          "title": "Notification System",
          "diagram": "../diagrams/system-design-lab-notification-system.html",
          "nodes": [
            {
              "id": "services",
              "label": "Business Services",
              "sublabel": "events",
              "explanation": "Define channels, priority classes, user preferences, delivery guarantees, volume spikes, provider constraints, and compliance requirements.",
              "type": "messagebus"
            },
            {
              "id": "api",
              "label": "Notification API",
              "sublabel": "validate + accept",
              "explanation": "A notification API validates requests, assigns IDs, checks basic preferences, and writes work to queues instead of calling providers synchronously.",
              "type": "backend"
            },
            {
              "id": "pref",
              "label": "Preference Store",
              "sublabel": "user channels",
              "explanation": "A router chooses channels based on preferences, priority, tenant policy, and provider health. Templates render localized content consistently.",
              "type": "external"
            },
            {
              "id": "queue",
              "label": "Priority Queues",
              "sublabel": "buffer + retry",
              "explanation": "A notification API validates requests, assigns IDs, checks basic preferences, and writes work to queues instead of calling providers synchronously.",
              "type": "messagebus"
            },
            {
              "id": "router",
              "label": "Channel Router",
              "sublabel": "email/SMS/push",
              "explanation": "A router chooses channels based on preferences, priority, tenant policy, and provider health. Templates render localized content consistently.",
              "type": "backend"
            },
            {
              "id": "template",
              "label": "Template Service",
              "sublabel": "render content",
              "explanation": "A router chooses channels based on preferences, priority, tenant policy, and provider health. Templates render localized content consistently.",
              "type": "backend"
            },
            {
              "id": "workers",
              "label": "Delivery Workers",
              "sublabel": "provider calls",
              "explanation": "Workers isolate provider integrations, implement bounded retries with jitter, record delivery status, deduplicate, and respect provider rate limits.",
              "type": "backend"
            },
            {
              "id": "providers",
              "label": "Providers",
              "sublabel": "SES/SMS/APNs/FCM",
              "explanation": "Workers isolate provider integrations, implement bounded retries with jitter, record delivery status, deduplicate, and respect provider rate limits.",
              "type": "backend"
            },
            {
              "id": "status",
              "label": "Status Store",
              "sublabel": "delivery state",
              "explanation": "Workers isolate provider integrations, implement bounded retries with jitter, record delivery status, deduplicate, and respect provider rate limits.",
              "type": "database"
            },
            {
              "id": "dlq",
              "label": "DLQ",
              "sublabel": "poison messages",
              "explanation": "Use DLQs, replay tooling, audit trails, per-provider failover, delivery metrics, and user-visible status where appropriate.",
              "type": "messagebus"
            },
            {
              "id": "obs",
              "label": "Observability",
              "sublabel": "delivery metrics",
              "explanation": "Use DLQs, replay tooling, audit trails, per-provider failover, delivery metrics, and user-visible status where appropriate.",
              "type": "cloud"
            }
          ]
        },
        {
          "id": "chat-system",
          "title": "Chat System",
          "diagram": "../diagrams/system-design-lab-chat-system.html",
          "nodes": [
            {
              "id": "sender",
              "label": "Sender",
              "sublabel": "mobile/web",
              "explanation": "One-to-one or group chat, ordering guarantees, read receipts, typing indicators, media, encryption expectations, and multi-device behavior.",
              "type": "backend"
            },
            {
              "id": "ws",
              "label": "WebSocket Gateway",
              "sublabel": "persistent connections",
              "explanation": "Persistent WebSocket or similar connections carry low-latency events. Gateways are stateful for connections but should not own canonical message history.",
              "type": "backend"
            },
            {
              "id": "auth",
              "label": "Auth Service",
              "sublabel": "session identity",
              "explanation": "Message writes are validated and appended durably. Fan-out routes messages to online connections and offline notification paths.",
              "type": "security"
            },
            {
              "id": "msg",
              "label": "Message Service",
              "sublabel": "validate + order",
              "explanation": "Persistent WebSocket or similar connections carry low-latency events. Gateways are stateful for connections but should not own canonical message history.",
              "type": "backend"
            },
            {
              "id": "store",
              "label": "Message Store",
              "sublabel": "partitioned history",
              "explanation": "Message writes are validated and appended durably. Fan-out routes messages to online connections and offline notification paths.",
              "type": "database"
            },
            {
              "id": "fanout",
              "label": "Fanout Service",
              "sublabel": "recipient routing",
              "explanation": "Message writes are validated and appended durably. Fan-out routes messages to online connections and offline notification paths.",
              "type": "backend"
            },
            {
              "id": "presence",
              "label": "Presence Service",
              "sublabel": "online state",
              "explanation": "Presence is ephemeral and approximate. Offline users receive pushes and synchronize history when reconnecting.",
              "type": "backend"
            },
            {
              "id": "push",
              "label": "Push Notifications",
              "sublabel": "offline users",
              "explanation": "Presence is ephemeral and approximate. Offline users receive pushes and synchronize history when reconnecting.",
              "type": "external"
            },
            {
              "id": "receiver",
              "label": "Receiver",
              "sublabel": "multi-device",
              "explanation": "One-to-one or group chat, ordering guarantees, read receipts, typing indicators, media, encryption expectations, and multi-device behavior.",
              "type": "backend"
            },
            {
              "id": "media",
              "label": "Media Pipeline",
              "sublabel": "objects + scanning",
              "explanation": "Partition by conversation or user, handle hot groups, media scanning, retries, duplicates, clock assumptions, multi-device ordering, and delivery telemetry.",
              "type": "backend"
            },
            {
              "id": "obs",
              "label": "Observability",
              "sublabel": "lag + delivery",
              "explanation": "Partition by conversation or user, handle hot groups, media scanning, retries, duplicates, clock assumptions, multi-device ordering, and delivery telemetry.",
              "type": "cloud"
            }
          ]
        },
        {
          "id": "request-lifecycle",
          "title": "Request Lifecycle",
          "diagram": "../diagrams/system-design-lab-request-lifecycle.html",
          "nodes": [
            {
              "id": "user",
              "label": "User",
              "sublabel": "browser/client",
              "explanation": "Define the user action, protocol, expected latency, payload size, geography, and whether the request is read or write heavy.",
              "type": "external"
            },
            {
              "id": "dns",
              "label": "DNS Resolver",
              "sublabel": "name → IP",
              "explanation": "DNS translates the name to an address; TCP/TLS or QUIC setup adds network round trips before application bytes move.",
              "type": "cloud"
            },
            {
              "id": "edge",
              "label": "CDN / Edge",
              "sublabel": "TLS + cache",
              "explanation": "DNS translates the name to an address; TCP/TLS or QUIC setup adds network round trips before application bytes move.",
              "type": "cloud"
            },
            {
              "id": "lb",
              "label": "Load Balancer",
              "sublabel": "entrypoint",
              "explanation": "The edge and load balancer terminate or forward traffic, then the application performs authentication, validation, and business logic.",
              "type": "backend"
            },
            {
              "id": "app",
              "label": "Application",
              "sublabel": "business logic",
              "explanation": "The edge and load balancer terminate or forward traffic, then the application performs authentication, validation, and business logic.",
              "type": "messagebus"
            },
            {
              "id": "cache",
              "label": "Cache",
              "sublabel": "fast reads",
              "explanation": "Most latency often comes from databases, caches, downstream APIs, serialization, queueing, and retries rather than application CPU alone.",
              "type": "database"
            },
            {
              "id": "db",
              "label": "Database",
              "sublabel": "durable state",
              "explanation": "Most latency often comes from databases, caches, downstream APIs, serialization, queueing, and retries rather than application CPU alone.",
              "type": "database"
            },
            {
              "id": "deps",
              "label": "Dependencies",
              "sublabel": "downstream APIs",
              "explanation": "Most latency often comes from databases, caches, downstream APIs, serialization, queueing, and retries rather than application CPU alone.",
              "type": "messagebus"
            },
            {
              "id": "trace",
              "label": "Tracing",
              "sublabel": "request timeline",
              "explanation": "Use distributed traces and SLIs to decompose total latency into network, application, cache, database, and downstream time.",
              "type": "cloud"
            },
            {
              "id": "slo",
              "label": "SLI / SLO",
              "sublabel": "latency budget",
              "explanation": "Use distributed traces and SLIs to decompose total latency into network, application, cache, database, and downstream time.",
              "type": "backend"
            }
          ]
        },
        {
          "id": "load-balancing",
          "title": "Load Balancing",
          "diagram": "../diagrams/system-design-lab-load-balancing.html",
          "nodes": [
            {
              "id": "users",
              "label": "Users",
              "sublabel": "many clients",
              "explanation": "One instance has finite capacity and is a single point of failure. A balancer presents one stable endpoint while spreading work.",
              "type": "external"
            },
            {
              "id": "dns",
              "label": "DNS",
              "sublabel": "geo/simple routing",
              "explanation": "L4 balancing routes connections by network tuple; L7 understands HTTP paths, headers, cookies, and can make application-aware routing decisions.",
              "type": "cloud"
            },
            {
              "id": "lb",
              "label": "Load Balancer",
              "sublabel": "L4 / L7",
              "explanation": "L4 balancing routes connections by network tuple; L7 understands HTTP paths, headers, cookies, and can make application-aware routing decisions.",
              "type": "backend"
            },
            {
              "id": "pool",
              "label": "Instance Pool",
              "sublabel": "stateless services",
              "explanation": "L4 balancing routes connections by network tuple; L7 understands HTTP paths, headers, cookies, and can make application-aware routing decisions.",
              "type": "backend"
            },
            {
              "id": "a",
              "label": "Instance A",
              "sublabel": "healthy",
              "explanation": "L4 balancing routes connections by network tuple; L7 understands HTTP paths, headers, cookies, and can make application-aware routing decisions.",
              "type": "backend"
            },
            {
              "id": "b",
              "label": "Instance B",
              "sublabel": "healthy",
              "explanation": "L4 balancing routes connections by network tuple; L7 understands HTTP paths, headers, cookies, and can make application-aware routing decisions.",
              "type": "backend"
            },
            {
              "id": "c",
              "label": "Instance C",
              "sublabel": "unhealthy",
              "explanation": "Only ready instances receive traffic. Shared sessions belong in external state, otherwise one instance failure or rebalance loses user context.",
              "type": "backend"
            },
            {
              "id": "hc",
              "label": "Health Checks",
              "sublabel": "liveness/readiness",
              "explanation": "Only ready instances receive traffic. Shared sessions belong in external state, otherwise one instance failure or rebalance loses user context.",
              "type": "backend"
            },
            {
              "id": "session",
              "label": "Session Store",
              "sublabel": "external state",
              "explanation": "Only ready instances receive traffic. Shared sessions belong in external state, otherwise one instance failure or rebalance loses user context.",
              "type": "database"
            },
            {
              "id": "asg",
              "label": "Autoscaling",
              "sublabel": "capacity control",
              "explanation": "Combine health checks, connection draining, autoscaling, and failure metrics. The balancer itself must also be redundant.",
              "type": "backend"
            }
          ]
        },
        {
          "id": "replication-failover",
          "title": "Replication and Failover",
          "diagram": "../diagrams/system-design-lab-replication-failover.html",
          "nodes": [
            {
              "id": "clients",
              "label": "Clients",
              "sublabel": "reads + writes",
              "explanation": "Define durability, read freshness, recovery time, recovery point, and whether replicas are synchronous or asynchronous.",
              "type": "external"
            },
            {
              "id": "proxy",
              "label": "DB Proxy",
              "sublabel": "routing",
              "explanation": "The primary records ordered mutations and replicas apply them. Replication improves availability and read capacity but introduces lag.",
              "type": "backend"
            },
            {
              "id": "primary",
              "label": "Primary DB",
              "sublabel": "write authority",
              "explanation": "The primary records ordered mutations and replicas apply them. Replication improves availability and read capacity but introduces lag.",
              "type": "external"
            },
            {
              "id": "r1",
              "label": "Replica A",
              "sublabel": "read copy",
              "explanation": "The primary records ordered mutations and replicas apply them. Replication improves availability and read capacity but introduces lag.",
              "type": "database"
            },
            {
              "id": "r2",
              "label": "Replica B",
              "sublabel": "read copy",
              "explanation": "The primary records ordered mutations and replicas apply them. Replication improves availability and read capacity but introduces lag.",
              "type": "database"
            },
            {
              "id": "wal",
              "label": "Replication Log",
              "sublabel": "ordered changes",
              "explanation": "The primary records ordered mutations and replicas apply them. Replication improves availability and read capacity but introduces lag.",
              "type": "database"
            },
            {
              "id": "monitor",
              "label": "Failure Detector",
              "sublabel": "health + consensus",
              "explanation": "Failover needs health detection, fencing, promotion, client reconfiguration, and protection against two primaries accepting writes.",
              "type": "backend"
            },
            {
              "id": "backup",
              "label": "Backups / PITR",
              "sublabel": "disaster recovery",
              "explanation": "Backups and point-in-time recovery are still required. Test failover, lag, replication slots, restoration time, and rollback.",
              "type": "database"
            },
            {
              "id": "runbook",
              "label": "Failover Runbook",
              "sublabel": "promotion + rollback",
              "explanation": "Backups and point-in-time recovery are still required. Test failover, lag, replication slots, restoration time, and rollback.",
              "type": "backend"
            }
          ]
        },
        {
          "id": "unique-ids",
          "title": "Unique IDs at Scale",
          "diagram": "../diagrams/system-design-lab-unique-ids.html",
          "nodes": [
            {
              "id": "writers",
              "label": "Distributed Writers",
              "sublabel": "many nodes",
              "explanation": "Decide whether IDs must be sortable, opaque, human-visible, collision-resistant, compact, or generated offline.",
              "type": "external"
            },
            {
              "id": "ids",
              "label": "ID Generator",
              "sublabel": "allocation service",
              "explanation": "UUIDs are simple and decentralized. Database sequences are ordered but can centralize allocation unless ranges are preallocated.",
              "type": "backend"
            },
            {
              "id": "uuid",
              "label": "UUID / Random",
              "sublabel": "decentralized",
              "explanation": "UUIDs are simple and decentralized. Database sequences are ordered but can centralize allocation unless ranges are preallocated.",
              "type": "backend"
            },
            {
              "id": "range",
              "label": "Range Allocator",
              "sublabel": "DB sequences",
              "explanation": "UUIDs are simple and decentralized. Database sequences are ordered but can centralize allocation unless ranges are preallocated.",
              "type": "backend"
            },
            {
              "id": "snow",
              "label": "Time-based ID",
              "sublabel": "timestamp+node+seq",
              "explanation": "UUIDs are simple and decentralized. Database sequences are ordered but can centralize allocation unless ranges are preallocated.",
              "type": "backend"
            },
            {
              "id": "db",
              "label": "Database",
              "sublabel": "uniqueness constraint",
              "explanation": "UUIDs are simple and decentralized. Database sequences are ordered but can centralize allocation unless ranges are preallocated.",
              "type": "database"
            },
            {
              "id": "clock",
              "label": "Clock Skew",
              "sublabel": "time instability",
              "explanation": "Snowflake-style IDs combine timestamp, node identity, and sequence for rough ordering without a central allocator.",
              "type": "backend"
            },
            {
              "id": "secret",
              "label": "Unpredictability",
              "sublabel": "public exposure",
              "explanation": "Clock rollback, node ID reuse, sequence exhaustion, collisions, and public predictability must be explicit.",
              "type": "security"
            },
            {
              "id": "index",
              "label": "Index Locality",
              "sublabel": "write amplification",
              "explanation": "Random IDs can fragment B-tree indexes. Sortable or locality-aware IDs may reduce write amplification but can expose ordering.",
              "type": "database"
            }
          ]
        },
        {
          "id": "consensus-leaders",
          "title": "Consensus and Leader Election",
          "diagram": "../diagrams/system-design-lab-consensus-leaders.html",
          "nodes": [
            {
              "id": "clients",
              "label": "Clients",
              "sublabel": "writes/reads",
              "explanation": "Replicas must agree on operation order and leadership even when machines fail or messages are delayed.",
              "type": "external"
            },
            {
              "id": "leader",
              "label": "Leader",
              "sublabel": "orders operations",
              "explanation": "A common design elects one leader that orders writes and replicates them to followers. The same ordered input produces the same state.",
              "type": "backend"
            },
            {
              "id": "f1",
              "label": "Follower A",
              "sublabel": "replica",
              "explanation": "A common design elects one leader that orders writes and replicates them to followers. The same ordered input produces the same state.",
              "type": "database"
            },
            {
              "id": "f2",
              "label": "Follower B",
              "sublabel": "replica",
              "explanation": "A common design elects one leader that orders writes and replicates them to followers. The same ordered input produces the same state.",
              "type": "database"
            },
            {
              "id": "log",
              "label": "Replicated Log",
              "sublabel": "same order",
              "explanation": "A common design elects one leader that orders writes and replicates them to followers. The same ordered input produces the same state.",
              "type": "database"
            },
            {
              "id": "quorum",
              "label": "Quorum",
              "sublabel": "majority ack",
              "explanation": "A common design elects one leader that orders writes and replicates them to followers. The same ordered input produces the same state.",
              "type": "backend"
            },
            {
              "id": "elect",
              "label": "Election",
              "sublabel": "term + votes",
              "explanation": "When the leader fails, a new election in a newer term chooses a replacement. Fencing prevents an old leader from continuing to accept writes.",
              "type": "backend"
            },
            {
              "id": "new",
              "label": "New Leader",
              "sublabel": "after failure",
              "explanation": "When the leader fails, a new election in a newer term chooses a replacement. Fencing prevents an old leader from continuing to accept writes.",
              "type": "backend"
            },
            {
              "id": "lin",
              "label": "Consistency Boundary",
              "sublabel": "linearizable ops",
              "explanation": "Consensus does not eliminate CAP trade-offs. Linearizable operations require careful read paths; stale follower reads are cheaper but weaker.",
              "type": "backend"
            },
            {
              "id": "part",
              "label": "Partition",
              "sublabel": "network split",
              "explanation": "Consensus does not eliminate CAP trade-offs. Linearizable operations require careful read paths; stale follower reads are cheaper but weaker.",
              "type": "backend"
            }
          ]
        },
        {
          "id": "message-queues-events",
          "title": "Message Queues and Events",
          "diagram": "../diagrams/system-design-lab-message-queues-events.html",
          "nodes": [
            {
              "id": "prod",
              "label": "Producer",
              "sublabel": "business event",
              "explanation": "A queue or log absorbs spikes and lets producers acknowledge accepted work without waiting for slow downstream processing.",
              "type": "messagebus"
            },
            {
              "id": "api",
              "label": "Ingest API",
              "sublabel": "validate + accept",
              "explanation": "Partitions allow parallel consumers. Keys control ordering affinity; more parallelism can weaken global ordering.",
              "type": "backend"
            },
            {
              "id": "queue",
              "label": "Queue / Stream",
              "sublabel": "durable buffer",
              "explanation": "Partitions allow parallel consumers. Keys control ordering affinity; more parallelism can weaken global ordering.",
              "type": "messagebus"
            },
            {
              "id": "part",
              "label": "Partitions",
              "sublabel": "parallel ordering",
              "explanation": "Partitions allow parallel consumers. Keys control ordering affinity; more parallelism can weaken global ordering.",
              "type": "backend"
            },
            {
              "id": "c1",
              "label": "Consumer A",
              "sublabel": "worker",
              "explanation": "Partitions allow parallel consumers. Keys control ordering affinity; more parallelism can weaken global ordering.",
              "type": "backend"
            },
            {
              "id": "c2",
              "label": "Consumer B",
              "sublabel": "worker",
              "explanation": "Partitions allow parallel consumers. Keys control ordering affinity; more parallelism can weaken global ordering.",
              "type": "backend"
            },
            {
              "id": "db",
              "label": "State Store",
              "sublabel": "effects + dedupe",
              "explanation": "At-least-once delivery is common. Consumers must be idempotent or use transactional/outbox patterns when exactly-once effects matter.",
              "type": "database"
            },
            {
              "id": "retry",
              "label": "Retry Topic",
              "sublabel": "backoff",
              "explanation": "At-least-once delivery is common. Consumers must be idempotent or use transactional/outbox patterns when exactly-once effects matter.",
              "type": "messagebus"
            },
            {
              "id": "dlq",
              "label": "DLQ",
              "sublabel": "poison messages",
              "explanation": "Retry transient failures with backoff and jitter. Poison messages move to a DLQ rather than blocking the partition forever.",
              "type": "messagebus"
            },
            {
              "id": "obs",
              "label": "Lag Metrics",
              "sublabel": "consumer health",
              "explanation": "Monitor consumer lag, oldest message age, retry volume, DLQ growth, processing latency, and replay safety.",
              "type": "cloud"
            }
          ]
        },
        {
          "id": "realtime-updates",
          "title": "Real-time Updates",
          "diagram": "../diagrams/system-design-lab-realtime-updates.html",
          "nodes": [
            {
              "id": "clients",
              "label": "Clients",
              "sublabel": "web/mobile",
              "explanation": "WebSockets are bidirectional; SSE is simple server-to-client streaming; polling is a fallback. Product latency and infrastructure constraints decide.",
              "type": "external"
            },
            {
              "id": "lb",
              "label": "Edge / LB",
              "sublabel": "terminate connections",
              "explanation": "Gateways own ephemeral sockets, not canonical state. Application services commit durable changes separately.",
              "type": "cloud"
            },
            {
              "id": "gw1",
              "label": "Gateway A",
              "sublabel": "connections",
              "explanation": "Gateways own ephemeral sockets, not canonical state. Application services commit durable changes separately.",
              "type": "backend"
            },
            {
              "id": "gw2",
              "label": "Gateway B",
              "sublabel": "connections",
              "explanation": "Gateways own ephemeral sockets, not canonical state. Application services commit durable changes separately.",
              "type": "backend"
            },
            {
              "id": "svc",
              "label": "App Service",
              "sublabel": "state changes",
              "explanation": "Gateways own ephemeral sockets, not canonical state. Application services commit durable changes separately.",
              "type": "backend"
            },
            {
              "id": "bus",
              "label": "Pub/Sub Bus",
              "sublabel": "fan-out events",
              "explanation": "Gateways own ephemeral sockets, not canonical state. Application services commit durable changes separately.",
              "type": "messagebus"
            },
            {
              "id": "store",
              "label": "Durable Store",
              "sublabel": "canonical state",
              "explanation": "Presence is approximate. Clients need resume tokens, backoff, replay or resync behavior, and multi-device duplicate handling.",
              "type": "database"
            },
            {
              "id": "presence",
              "label": "Presence",
              "sublabel": "ephemeral online state",
              "explanation": "Presence is approximate. Clients need resume tokens, backoff, replay or resync behavior, and multi-device duplicate handling.",
              "type": "backend"
            },
            {
              "id": "push",
              "label": "Push Fallback",
              "sublabel": "offline notification",
              "explanation": "Track concurrent connections, event lag, dropped sockets, reconnect storms, memory per connection, and offline push fallback.",
              "type": "backend"
            },
            {
              "id": "metrics",
              "label": "Connection Metrics",
              "sublabel": "lag + drops",
              "explanation": "Track concurrent connections, event lag, dropped sockets, reconnect storms, memory per connection, and offline push fallback.",
              "type": "cloud"
            }
          ]
        },
        {
          "id": "news-feed",
          "title": "News Feed",
          "diagram": "../diagrams/system-design-lab-news-feed.html",
          "nodes": [
            {
              "id": "author",
              "label": "Author",
              "sublabel": "creates post",
              "explanation": "Define follow graph scale, ranking requirements, media types, freshness target, pagination, ads/moderation, and read/write ratio.",
              "type": "external"
            },
            {
              "id": "postapi",
              "label": "Post API",
              "sublabel": "validate + persist",
              "explanation": "Posts are persisted canonically. Fan-out-on-write pushes items to follower timelines; fan-out-on-read computes timelines when opened.",
              "type": "backend"
            },
            {
              "id": "postdb",
              "label": "Post Store",
              "sublabel": "canonical posts",
              "explanation": "Posts are persisted canonically. Fan-out-on-write pushes items to follower timelines; fan-out-on-read computes timelines when opened.",
              "type": "database"
            },
            {
              "id": "fanout",
              "label": "Fanout Workers",
              "sublabel": "write/read fan-out",
              "explanation": "Posts are persisted canonically. Fan-out-on-write pushes items to follower timelines; fan-out-on-read computes timelines when opened.",
              "type": "backend"
            },
            {
              "id": "feedcache",
              "label": "Feed Cache",
              "sublabel": "per-user timelines",
              "explanation": "Posts are persisted canonically. Fan-out-on-write pushes items to follower timelines; fan-out-on-read computes timelines when opened.",
              "type": "external"
            },
            {
              "id": "rank",
              "label": "Ranking Service",
              "sublabel": "score + filter",
              "explanation": "The feed API reads cached candidates, applies ranking, filtering, pagination cursors, and privacy checks before returning a page.",
              "type": "backend"
            },
            {
              "id": "reader",
              "label": "Reader",
              "sublabel": "opens feed",
              "explanation": "Define follow graph scale, ranking requirements, media types, freshness target, pagination, ads/moderation, and read/write ratio.",
              "type": "external"
            },
            {
              "id": "feedapi",
              "label": "Feed API",
              "sublabel": "paginated read",
              "explanation": "Posts are persisted canonically. Fan-out-on-write pushes items to follower timelines; fan-out-on-read computes timelines when opened.",
              "type": "backend"
            },
            {
              "id": "media",
              "label": "Media Pipeline",
              "sublabel": "objects + processing",
              "explanation": "Very high-fan-out authors are expensive to push. A hybrid model pulls celebrity posts at read time and merges them with precomputed timelines.",
              "type": "backend"
            },
            {
              "id": "celebrity",
              "label": "Celebrity Path",
              "sublabel": "pull on read",
              "explanation": "Very high-fan-out authors are expensive to push. A hybrid model pulls celebrity posts at read time and merges them with precomputed timelines.",
              "type": "backend"
            },
            {
              "id": "metrics",
              "label": "Feed Metrics",
              "sublabel": "latency + freshness",
              "explanation": "Media moves through object storage and asynchronous processing. Measure freshness, feed latency, cache hit ratio, ranking failures, and fan-out lag.",
              "type": "cloud"
            }
          ]
        },
        {
          "id": "observability",
          "title": "Observability and SLOs",
          "diagram": "../diagrams/system-design-lab-observability.html",
          "nodes": [
            {
              "id": "users",
              "label": "Users",
              "sublabel": "symptoms",
              "explanation": "Observability should answer whether users are hurt, where the failure boundary is, and whether a change made things better or worse.",
              "type": "external"
            },
            {
              "id": "edge",
              "label": "Edge / APIs",
              "sublabel": "entrypoints",
              "explanation": "Metrics show aggregate shape, logs preserve discrete events, and traces connect causality across service boundaries through propagated context.",
              "type": "cloud"
            },
            {
              "id": "svc",
              "label": "Services",
              "sublabel": "spans + logs",
              "explanation": "Metrics show aggregate shape, logs preserve discrete events, and traces connect causality across service boundaries through propagated context.",
              "type": "backend"
            },
            {
              "id": "db",
              "label": "Data Stores",
              "sublabel": "query signals",
              "explanation": "Latency, correctness, availability, freshness, durability, and saturation should map to user experience rather than implementation noise.",
              "type": "database"
            },
            {
              "id": "metrics",
              "label": "Metrics",
              "sublabel": "aggregated SLIs",
              "explanation": "Latency, correctness, availability, freshness, durability, and saturation should map to user experience rather than implementation noise.",
              "type": "cloud"
            },
            {
              "id": "logs",
              "label": "Logs",
              "sublabel": "structured events",
              "explanation": "Latency, correctness, availability, freshness, durability, and saturation should map to user experience rather than implementation noise.",
              "type": "backend"
            },
            {
              "id": "traces",
              "label": "Traces",
              "sublabel": "causal path",
              "explanation": "Latency, correctness, availability, freshness, durability, and saturation should map to user experience rather than implementation noise.",
              "type": "backend"
            },
            {
              "id": "slo",
              "label": "SLO / Error Budget",
              "sublabel": "target + burn",
              "explanation": "Latency, correctness, availability, freshness, durability, and saturation should map to user experience rather than implementation noise.",
              "type": "backend"
            },
            {
              "id": "alert",
              "label": "Alerting",
              "sublabel": "actionable symptoms",
              "explanation": "SLO burn-rate alerts page when user experience is at risk. Dashboards support diagnosis but are not themselves alerting strategy.",
              "type": "backend"
            },
            {
              "id": "incident",
              "label": "Incident Review",
              "sublabel": "root cause + fixes",
              "explanation": "Use incidents, deploy markers, rollback evidence, and post-incident actions to improve both the system and its instrumentation.",
              "type": "backend"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "users",
          "label": "Users",
          "sublabel": "global traffic",
          "explanation": "Users generate read and write traffic that must be absorbed without overloading one node.",
          "type": "external"
        },
        {
          "id": "edge",
          "label": "DNS + CDN",
          "sublabel": "edge caching",
          "explanation": "DNS routes users and CDN caches static or cacheable responses near them.",
          "type": "cloud"
        },
        {
          "id": "lb",
          "label": "Load Balancer",
          "sublabel": "health-aware routing",
          "explanation": "The load balancer distributes traffic across healthy stateless instances.",
          "type": "security"
        },
        {
          "id": "api",
          "label": "Stateless APIs",
          "sublabel": "horizontal scaling",
          "explanation": "Stateless services can scale horizontally because no request depends on local instance state.",
          "type": "backend"
        },
        {
          "id": "cache",
          "label": "Redis Cache",
          "sublabel": "hot reads + rate limits",
          "explanation": "Cache absorbs repeated reads and shared ephemeral state.",
          "type": "database"
        },
        {
          "id": "db",
          "label": "Primary DB",
          "sublabel": "writes + reads",
          "explanation": "The primary database owns durable writes; replicas can offload reads.",
          "type": "database"
        },
        {
          "id": "queue",
          "label": "Queue / Stream",
          "sublabel": "async work",
          "explanation": "Queues absorb spikes and move expensive work to asynchronous workers.",
          "type": "messagebus"
        }
      ]
    },
    {
      "id": "docker-kubernetes",
      "title": "Docker & Kubernetes",
      "category": "core",
      "summary": "Containers, images, Kubernetes workloads, probes, resources, scaling, and deployment.",
      "sourcePath": "../docker-kubernetes.md",
      "diagram": "../diagrams/kubernetes-runtime.html",
      "questions": [
        {
          "category": "General",
          "question": "Container vs virtual machine?",
          "answer": "Containers share the host kernel and isolate processes with namespaces and cgroups; VMs virtualize hardware and run separate kernels. Containers are lighter, while VMs provide a stronger machine boundary.",
          "references": [
            {
              "label": "Docker containers",
              "url": "https://docs.docker.com/learn/content/what-is-a-container/"
            }
          ],
          "focus": "svc"
        },
        {
          "category": "General",
          "question": "Why are Docker image layers important?",
          "answer": "Layers enable cache reuse and smaller incremental transfers. Ordering Dockerfile instructions by change frequency directly affects build speed and image efficiency.",
          "references": [
            {
              "label": "Dockerfile best practices",
              "url": "https://docs.docker.com/develop/develop-images/dockerfile_best-practices/"
            }
          ],
          "focus": "pods"
        },
        {
          "category": "General",
          "question": "What are the main Kubernetes control-plane components?",
          "answer": "The API server exposes the control plane, etcd stores cluster state, the scheduler assigns pods to nodes, and controllers reconcile desired versus actual state.",
          "references": [
            {
              "label": "Kubernetes components",
              "url": "https://kubernetes.io/docs/concepts/overview/components/"
            }
          ],
          "focus": "control"
        },
        {
          "category": "General",
          "question": "Deployment vs StatefulSet?",
          "answer": "Deployments manage interchangeable stateless replicas; StatefulSets provide stable network identity, ordered operations, and persistent volume association for stateful workloads.",
          "references": [
            {
              "label": "Kubernetes workloads",
              "url": "https://kubernetes.io/docs/concepts/workloads/"
            }
          ],
          "focus": "svc"
        },
        {
          "category": "General",
          "question": "Readiness vs liveness vs startup probes?",
          "answer": "Readiness controls whether traffic is sent, liveness determines whether the container should restart, and startup protects slow-starting applications by delaying the other checks.",
          "references": [
            {
              "label": "Kubernetes probes",
              "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"
            }
          ],
          "focus": "control"
        },
        {
          "category": "General",
          "question": "Requests vs limits?",
          "answer": "Requests influence scheduling and guaranteed resource allocation; limits cap usage. Bad memory limits cause OOM kills, while missing requests lead to poor placement and contention.",
          "references": [
            {
              "label": "Resource management",
              "url": "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/"
            }
          ],
          "focus": "pods"
        },
        {
          "category": "General",
          "question": "How does HPA scale pods?",
          "answer": "The Horizontal Pod Autoscaler compares observed metrics such as CPU or custom metrics against targets and adjusts replica count within configured bounds. It does not scale nodes by itself.",
          "references": [
            {
              "label": "HPA documentation",
              "url": "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/"
            }
          ],
          "focus": "pods"
        },
        {
          "category": "General",
          "question": "Rolling update vs blue-green vs canary?",
          "answer": "Rolling updates replace instances gradually, blue-green switches traffic between two environments, and canary exposes a small cohort first with metric gates. The choice balances infrastructure cost, risk, and rollback speed.",
          "references": [
            {
              "label": "Kubernetes deployments",
              "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"
            }
          ],
          "focus": "user"
        }
      ],
      "sections": [
        {
          "title": "Docker Internals",
          "body": "Docker solves the \"works on my machine\" problem by packaging the application, its runtime, libraries, and configuration into a single portable **image**. At runtime, Docker creates a **container** — an isolated process on the host OS, sharing the host kernel but with its own filesystem, network stack, and process space. This isolation is achieved through Linux kernel primitives (namespaces and cgroups) rather than hardware virtualization, making containers start in milliseconds and consume megabytes rather than gigabytes. The layered filesystem (OverlayFS) is what makes image builds fast: unchanged layers are reused from cache.\n\n**Docker** packages an application and all its dependencies into a portable **image** that runs identically in any environment.\n\n### Container vs VM\n\n| | Container | Virtual Machine |\n|---|---|---|\n| Isolation | Process-level (namespaces + cgroups) | Full OS virtualization (hypervisor) |\n| Startup | Milliseconds | Minutes |\n| Size | MBs | GBs |\n| Overhead | Near-zero | Significant |\n| Kernel | Shared with host | Separate guest kernel |\n| Use case | App packaging, microservices | Full OS isolation, legacy apps |\n\n### Linux Primitives Used by Docker\n\n| Feature | What it does |\n|---|---|\n| **Namespaces** | Isolate: PID, network, mount, UTS (hostname), IPC, user |\n| **cgroups** | Limit CPU, memory, I/O, network bandwidth per container |\n| **Union FS (OverlayFS)** | Layer filesystem — each instruction creates a layer |\n| **seccomp** | Restrict syscalls (security hardening) |\n\n### Image Layers & Caching\n\n```\nImage = stack of read-only layers + writable container layer on top\n\nLayer 1: FROM eclipse-temurin:21-jre    (base OS + JRE)\nLayer 2: WORKDIR /app                   (tiny)\nLayer 3: COPY *.jar app.jar             (your JAR)\nLayer 4: ENTRYPOINT [...]               (metadata)\n\nContainer: writable layer on top (deleted on container removal)\n```\n\n**Cache invalidation:** A layer is rebuilt when its instruction or any preceding layer changes. Order instructions from least-changing to most-changing."
        },
        {
          "title": "Dockerfile Best Practices",
          "body": "A poorly written Dockerfile leads to large images (slow to push/pull), slow builds (no cache reuse), security vulnerabilities (running as root), and JVM misconfiguration (reading wrong memory limits). The multi-stage build pattern solves the image size problem: the build stage uses a full JDK but its output is discarded; only the compiled JAR is copied into a lean JRE-only runtime image. **Layer ordering matters for caching**: copy `pom.xml` and download dependencies before copying source code — so a code-only change doesn't invalidate the expensive dependency download layer.\n\n### Multi-Stage Build (Java Spring Boot)\n\n```dockerfile\n# Stage 1: Build\nFROM eclipse-temurin:21-jdk AS build\nWORKDIR /app\n\n# Copy dependency descriptors first (cache layer if pom.xml unchanged)\nCOPY pom.xml .\nCOPY .mvn .mvn\nCOPY mvnw .\nRUN ./mvnw dependency:go-offline -q\n\n# Then copy source (this layer busts on code changes)\nCOPY src ./src\nRUN ./mvnw package -DskipTests\n\n# Stage 2: Layered runtime (Spring Boot 2.3+ layered JAR)\nFROM eclipse-temurin:21-jre AS runtime\nWORKDIR /app\n\n# Create non-root user\nRUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser\n\n# Spring Boot layered JAR: extract layers for better caching\nCOPY --from=build /app/target/*.jar app.jar\nRUN java -Djarmode=layertools -jar app.jar extract\n\n# dependencies layer (changes rarely) cached separately from app layer\nCOPY --from=build /app/target/extracted/dependencies/ ./\nCOPY --from=build /app/target/extracted/spring-boot-loader/ ./\nCOPY --from=build /app/target/extracted/snapshot-dependencies/ ./\nCOPY --from=build /app/target/extracted/application/ ./\n\nUSER appuser\nEXPOSE 8080\n\nENTRYPOINT [\"java\",\n  \"-XX:+UseContainerSupport\",\n  \"-XX:MaxRAMPercentage=75.0\",\n  \"-Djava.security.egd=file:/dev/./urandom\",\n  \"org.springframework.boot.loader.launch.JarLauncher\"]\n```\n\n### Key Dockerfile Principles\n\n| Practice | Why |\n|---|---|\n| `UseContainerSupport` | JVM respects container CPU/memory limits (default since Java 10) |\n| `MaxRAMPercentage=75.0` | Leave 25% for OS, off-heap, GC overhead |\n| Non-root user | Security — principle of least privilege |\n| `.dockerignore` | Exclude `target/`, `.git/`, `*.md` → smaller build context, faster builds |\n| Fixed image tags | Never use `latest` in production — non-reproducible builds |\n| Minimal base image | Use JRE not JDK at runtime; consider distroless for smaller attack surface |\n\n### .dockerignore\n\n```\ntarget/\n.git/\n*.md\n*.log\n.env\nnode_modules/\n```"
        },
        {
          "title": "Docker Networking & Storage",
          "body": "Docker's default bridge network gives each container its own virtual NIC and IP, isolated from the host. Containers on the same user-defined bridge network can reach each other by **container name** as a DNS hostname — critical for multi-container setups (app → database). The `host` network mode removes isolation entirely and shares the host's network stack, eliminating NAT overhead (useful for latency-sensitive workloads). For data persistence, **volumes** (Docker-managed) survive container deletion and are portable across machines; **bind mounts** (host path → container path) are simpler for development (live code reload).\n\n### Network Modes\n\n| Mode | Description | Use Case |\n|---|---|---|\n| `bridge` (default) | Private network; containers communicate by name | Most containers |\n| `host` | Container shares host network stack | High-performance, when port mapping overhead matters |\n| `none` | No networking | Batch processing, offline jobs |\n| `overlay` | Multi-host networking (Swarm/K8s) | Distributed deployments |\n\n```bash\n# Create custom bridge network (containers can reach each other by name)\ndocker network create my-app-net\ndocker run --network my-app-net --name postgres postgres:15\ndocker run --network my-app-net --name app my-app  # can reach postgres:5432\n```\n\n### Volumes vs Bind Mounts\n\n| | Volume | Bind Mount |\n|---|---|---|\n| Managed by | Docker | Host OS |\n| Location | Docker storage dir | Any host path |\n| Portability | High | Low (path-dependent) |\n| Use case | Production persistence | Dev (live code reload) |\n\n```bash\ndocker run -v my-data:/var/lib/postgresql/data postgres  # named volume\ndocker run -v $(pwd)/src:/app/src my-app  # bind mount for dev\n```"
        },
        {
          "title": "Kubernetes Architecture",
          "body": "Kubernetes automates the deployment, scaling, and self-healing of containerized applications. Its control plane maintains the **desired state** (what you declared in YAML) and continuously reconciles it with **actual state** (what's running on nodes). The API Server is the single gateway to the cluster — all tools (kubectl, CI/CD, controllers) communicate through it. `etcd` is the ground truth — the entire cluster state is stored there. Worker nodes run the actual containers, with `kubelet` ensuring pods match their specification and `kube-proxy` maintaining network rules for Services. Understanding this separation (control plane vs data plane) is fundamental.\n\n```mermaid\nflowchart TD\n    subgraph ControlPlane[\"Control Plane\"]\n        API[API Server\\ngateway for all ops] <--> etcd[(etcd\\nsource of truth)]\n        API --- Sched[Scheduler\\nassigns pods to nodes]\n        API --- CM[Controller Manager\\nensures desired state]\n        API --- CCM[Cloud Controller\\nLB, volumes, nodes]\n    end\n    subgraph Node1[\"Worker Node 1\"]\n        Kub1[kubelet\\nagent] --> Pod1[Pod\\ncontainer+sidecar]\n        Kub1 --> Pod2[Pod]\n        KP1[kube-proxy\\niptables/IPVS rules]\n    end\n    subgraph Node2[\"Worker Node 2\"]\n        Kub2[kubelet] --> Pod3[Pod]\n        KP2[kube-proxy]\n    end\n    API <--> Kub1 & Kub2\n    Users[kubectl / CI-CD] --> API\n```\n\n### Control Plane Components\n\n| Component | Role |\n|---|---|\n| **API Server** | Single entry point; validates, authenticates, persists to etcd |\n| **etcd** | Distributed KV store; only API server reads/writes etcd |\n| **Scheduler** | Watches unscheduled pods; assigns to node based on resources, affinity, taints |\n| **Controller Manager** | Runs controllers: ReplicaSet, Deployment, Node, Job... ensures actual = desired |\n| **Cloud Controller** | Provisions cloud LBs, persistent volumes, node lifecycle |\n\n### Worker Node Components\n\n| Component | Role |\n|---|---|\n| **kubelet** | Talks to API server; ensures containers in pods are running and healthy |\n| **kube-proxy** | Implements Service abstraction via iptables/IPVS; routes traffic to pod IPs |\n| **Container runtime** | containerd / CRI-O — pulls images, starts/stops containers |"
        },
        {
          "title": "Workloads & Services",
          "body": "Kubernetes provides specialized workload types for different scenarios. A **Deployment** manages stateless replicas — it handles rolling updates, rollbacks, and automatic rescheduling if a pod fails. A **StatefulSet** is for stateful applications (databases, Kafka) — it assigns stable pod names, stable DNS entries, and dedicated persistent volumes that survive pod restarts. Choosing the wrong type is a common mistake: running a database as a Deployment means it might be rescheduled to a different node and lose its data. **Services** are the stable virtual IPs and DNS names that abstract over the ephemeral pod IPs that change on every restart.\n\n### Deployment (stateless apps)\n\n```yaml\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: order-service\n  labels:\n    app: order-service\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: order-service\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxSurge: 1          # allow 1 extra pod during update\n      maxUnavailable: 0    # never go below replica count\n  template:\n    metadata:\n      labels:\n        app: order-service\n    spec:\n      containers:\n      - name: app\n        image: my-registry/order-service:1.2.0  # always pin version\n        ports:\n        - containerPort: 8080\n        resources:\n          requests:             # guaranteed\n            cpu: \"250m\"\n            memory: \"256Mi\"\n          limits:               # hard cap (OOMKilled if exceeded)\n            cpu: \"500m\"\n            memory: \"512Mi\"\n        livenessProbe:\n          httpGet: { path: /actuator/health/liveness, port: 8080 }\n          initialDelaySeconds: 45\n          periodSeconds: 10\n          failureThreshold: 3\n        readinessProbe:\n          httpGet: { path: /actuator/health/readiness, port: 8080 }\n          periodSeconds: 5\n          failureThreshold: 3\n```\n\n### StatefulSet (stateful apps — databases, Kafka)\n\n```yaml\napiVersion: apps/v1\nkind: StatefulSet\nmetadata:\n  name: postgres\nspec:\n  serviceName: postgres-headless  # required: headless service\n  replicas: 3\n  template:\n    spec:\n      containers:\n      - name: postgres\n        image: postgres:15\n        volumeMounts:\n        - name: data\n          mountPath: /var/lib/postgresql/data\n  volumeClaimTemplates:\n  - metadata:\n      name: data\n    spec:\n      storageClassName: gp2\n      accessModes: [ReadWriteOnce]\n      resources:\n        requests:\n          storage: 20Gi\n```\n\n**StatefulSet guarantees:**\n- Stable pod names: `postgres-0`, `postgres-1`, `postgres-2`\n- Stable DNS: `postgres-0.postgres-headless.namespace.svc.cluster.local`\n- Ordered start/stop (postgres-0 starts first, stops last)\n- Persistent volumes survive pod restart\n\n### Other Workload Types\n\n| Kind | Use Case |\n|---|---|\n| **Job** | Run once to completion (batch, migration) |\n| **CronJob** | Scheduled recurring jobs |\n| **DaemonSet** | One pod per node (log shippers, monitoring agents) |\n| **Deployment** | Stateless apps |\n| **StatefulSet** | Stateful apps with stable identity |\n\n### Service Types\n\n```yaml\n# ClusterIP — internal traffic only (default)\nspec:\n  type: ClusterIP\n  selector: { app: order-service }\n  ports: [{ port: 80, targetPort: 8080 }]\n\n# NodePort — exposes on each node's IP:port (dev/testing)\nspec:\n  type: NodePort\n  ports: [{ port: 80, targetPort: 8080, nodePort: 30080 }]\n\n# LoadBalancer — provisions cloud LB (production external access)\nspec:\n  type: LoadBalancer\n  ports: [{ port: 80, targetPort: 8080 }]\n```"
        },
        {
          "title": "Configuration & Secrets",
          "body": "Kubernetes separates configuration from the container image (12-factor app principle). `ConfigMap` stores non-sensitive key-value pairs; `Secret` stores sensitive data base64-encoded (note: base64 is *encoding*, not *encryption* — anyone with cluster access can decode it). For true secrets management in production, use **External Secrets Operator** to sync from AWS Secrets Manager, HashiCorp Vault, or GCP Secret Manager into Kubernetes Secrets. Secrets can be injected as environment variables or mounted as files — file mounting is preferable because the app can detect changes without restarting.\n\n```yaml\n# ConfigMap — non-sensitive configuration\napiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: app-config\ndata:\n  SPRING_PROFILES_ACTIVE: \"prod\"\n  DB_HOST: \"postgres-service\"\n  LOG_LEVEL: \"INFO\"\n---\n# Secret — base64 encoded at rest (NOT encrypted by default)\n# Use Vault, AWS Secrets Manager, or Sealed Secrets for real encryption\napiVersion: v1\nkind: Secret\nmetadata:\n  name: app-secrets\ntype: Opaque\ndata:\n  DB_PASSWORD: cGFzc3dvcmQ=    # echo -n \"password\" | base64\n  JWT_SECRET: c2VjcmV0a2V5...\n```\n\n```yaml\n# Reference in pod spec\nspec:\n  containers:\n  - name: app\n    envFrom:\n    - configMapRef:\n        name: app-config\n    - secretRef:\n        name: app-secrets\n    # Or as files mounted in volume\n    volumeMounts:\n    - name: secrets\n      mountPath: /etc/secrets\n      readOnly: true\n  volumes:\n  - name: secrets\n    secret:\n      secretName: app-secrets\n```\n\n**Security best practices:**\n- Never store secrets in ConfigMaps\n- Use external secret management: HashiCorp Vault, AWS Secrets Manager + External Secrets Operator\n- Enable etcd encryption at rest\n- Limit Secret access via RBAC (least privilege)"
        },
        {
          "title": "Scaling, Health & Scheduling",
          "body": "Kubernetes scaling and health management are tightly coupled. The **HPA** watches metrics (CPU, memory, custom metrics via KEDA) and adjusts replica count automatically. But scaling is only effective if **readiness probes** correctly reflect when a pod is ready to serve traffic — a pod that's starting up but not yet warm should not receive requests. **Liveness probes** detect a deadlocked or corrupted process and trigger a restart. **Resource requests and limits** are the foundation: requests enable the scheduler to make intelligent placement decisions; limits prevent one runaway pod from starving its neighbors.\n\n### Horizontal Pod Autoscaler (HPA)\n\n```yaml\napiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\nmetadata:\n  name: order-service-hpa\nspec:\n  scaleTargetRef:\n    apiVersion: apps/v1\n    kind: Deployment\n    name: order-service\n  minReplicas: 2\n  maxReplicas: 20\n  metrics:\n  - type: Resource\n    resource:\n      name: cpu\n      target:\n        type: Utilization\n        averageUtilization: 70\n  - type: Resource\n    resource:\n      name: memory\n      target:\n        type: Utilization\n        averageUtilization: 80\n  # Custom metric (e.g., Kafka consumer lag via KEDA)\n  - type: External\n    external:\n      metric:\n        name: kafka_consumer_lag\n      target:\n        type: AverageValue\n        averageValue: \"1000\"\n  behavior:\n    scaleDown:\n      stabilizationWindowSeconds: 300  # wait 5min before scaling down\n```\n\n### Probes\n\n| Probe | Failure Action | Use Case |\n|---|---|---|\n| **Liveness** | Restart container | App is deadlocked or in bad state |\n| **Readiness** | Remove from Service endpoints | App is starting up or temporarily overloaded |\n| **Startup** | Allow slow startup before liveness kicks in | Slow-starting apps (migrations, etc.) |\n\n```yaml\nstartupProbe:\n  httpGet: { path: /actuator/health, port: 8080 }\n  failureThreshold: 30   # allow up to 30 * 10s = 5min to start\n  periodSeconds: 10\n\nlivenessProbe:\n  httpGet: { path: /actuator/health/liveness, port: 8080 }\n  initialDelaySeconds: 0  # startupProbe guards this\n  periodSeconds: 10\n  failureThreshold: 3\n\nreadinessProbe:\n  httpGet: { path: /actuator/health/readiness, port: 8080 }\n  periodSeconds: 5\n  failureThreshold: 3\n```\n\n### Resource Requests vs Limits\n\n```\nRequests: guaranteed resources — used for scheduling decisions\nLimits: hard cap — container killed/throttled when exceeded\n\nOOMKilled: container exceeded memory limit\nCPU throttle: container can't burst above CPU limit (not killed, just throttled)\n\nBest practice:\n  requests = average expected usage\n  limits = 2-3x requests (allow bursting but cap runaway processes)\n```\n\n### Pod Scheduling Controls\n\n```yaml\n# Node affinity — prefer or require specific nodes\naffinity:\n  nodeAffinity:\n    requiredDuringSchedulingIgnoredDuringExecution:\n      nodeSelectorTerms:\n      - matchExpressions:\n        - key: node-type\n          operator: In\n          values: [high-memory]\n\n# Pod anti-affinity — spread across nodes for HA\n  podAntiAffinity:\n    preferredDuringSchedulingIgnoredDuringExecution:\n    - weight: 100\n      podAffinityTerm:\n        labelSelector:\n          matchLabels: { app: order-service }\n        topologyKey: kubernetes.io/hostname  # different nodes\n\n# Taints & Tolerations — reserve nodes for specific workloads\n# Taint node: kubectl taint nodes node1 dedicated=gpu:NoSchedule\ntolerations:\n- key: dedicated\n  value: gpu\n  effect: NoSchedule\n```"
        },
        {
          "title": "Kubernetes Networking & Ingress",
          "body": "Kubernetes networking has a flat model: every pod gets its own IP and can reach any other pod directly, regardless of which node it's on. This is implemented by a **CNI plugin** (Calico, Flannel, Cilium). **Services** abstract over pod IPs with a stable virtual IP (ClusterIP), load-balanced across healthy pods. **Ingress** exposes Services to external traffic with path-based routing and TLS termination — it requires an **Ingress Controller** (nginx, Traefik, AWS ALB) to actually implement it. **NetworkPolicy** adds firewall rules at the pod level — by default all pods can talk to all pods, which is a security risk in production.\n\n### Service DNS\n\nEvery Service gets a DNS entry: `<service>.<namespace>.svc.cluster.local`\n\n```\norder-service.default.svc.cluster.local → ClusterIP → Pod IPs\n```\n\nPod-to-pod communication uses this DNS — no hardcoded IPs.\n\n### Ingress\n\n```yaml\napiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: api-ingress\n  annotations:\n    nginx.ingress.kubernetes.io/rewrite-target: /\n    cert-manager.io/cluster-issuer: letsencrypt-prod\nspec:\n  ingressClassName: nginx\n  tls:\n  - hosts: [api.example.com]\n    secretName: api-tls\n  rules:\n  - host: api.example.com\n    http:\n      paths:\n      - path: /orders\n        pathType: Prefix\n        backend:\n          service:\n            name: order-service\n            port: { number: 80 }\n      - path: /payments\n        pathType: Prefix\n        backend:\n          service:\n            name: payment-service\n            port: { number: 80 }\n```\n\n### NetworkPolicy (micro-segmentation)\n\n```yaml\napiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: order-service-netpol\nspec:\n  podSelector:\n    matchLabels: { app: order-service }\n  policyTypes: [Ingress, Egress]\n  ingress:\n  - from:\n    - podSelector: { matchLabels: { app: api-gateway } }\n    ports: [{ port: 8080 }]\n  egress:\n  - to:\n    - podSelector: { matchLabels: { app: postgres } }\n    ports: [{ port: 5432 }]\n```"
        },
        {
          "title": "Helm & Service Mesh",
          "body": "**Helm** is the package manager for Kubernetes — it templates YAML manifests with Go templating and values files, making it possible to deploy the same application to dev/staging/prod with different configurations by overriding values. A **service mesh** (Istio, Linkerd) injects a sidecar proxy (Envoy) into every pod, creating a transparent network layer that handles mTLS, canary traffic splitting, circuit breaking, and distributed tracing — all without any application code changes. The trade-off: service meshes add operational complexity and latency (sidecar processing). Worth it for large microservices systems needing strong security and observability.\n\n### Helm\n\nKubernetes package manager — templates + values files:\n\n```bash\nhelm install order-service ./helm/order-service \\\n  --set image.tag=1.2.0 \\\n  --set replicas=3 \\\n  -f values-prod.yaml\n\nhelm upgrade order-service ./helm/order-service --set image.tag=1.3.0\nhelm rollback order-service 1  # rollback to revision 1\n```\n\n**Chart structure:**\n```\nmy-chart/\n  Chart.yaml         # metadata\n  values.yaml        # default values\n  templates/\n    deployment.yaml  # uses {{ .Values.image.tag }}\n    service.yaml\n    hpa.yaml\n    ingress.yaml\n```\n\n### Service Mesh (Istio / Linkerd)\n\nSidecar proxy (Envoy) injected into each pod — handles:\n\n| Feature | Benefit |\n|---|---|\n| mTLS | Automatic encryption between services |\n| Traffic management | Canary deployments, traffic splitting, retries |\n| Observability | Distributed tracing, metrics, dashboards (Kiali) |\n| Circuit breaking | At the network level, no app code changes |\n| Rate limiting | Per-service or per-endpoint |\n\n```yaml\n# Istio: traffic splitting (canary — 90% v1, 10% v2)\napiVersion: networking.istio.io/v1alpha3\nkind: VirtualService\nmetadata:\n  name: order-service\nspec:\n  hosts: [order-service]\n  http:\n  - route:\n    - destination: { host: order-service, subset: v1 }\n      weight: 90\n    - destination: { host: order-service, subset: v2 }\n      weight: 10\n```\n\n### Kubernetes Deployment Strategies\n\n| Strategy | Zero Downtime | Risk | Use Case |\n|---|---|---|---|\n| **Rolling Update** | ✅ | Low | Default; works for backward-compatible changes |\n| **Blue/Green** | ✅ | Medium | Switch all traffic at once; instant rollback |\n| **Canary** | ✅ | Low | Gradual traffic shift; test with real users |\n| **Recreate** | ❌ | High | Simple apps; acceptable downtime |\n\n```mermaid\nflowchart LR\n    subgraph BlueGreen[\"Blue/Green\"]\n        LB1[Load Balancer] -->|switch| Blue[Blue\\nv1 active]\n        LB1 -.->|after switch| Green[Green\\nv2 standby]\n    end\n    subgraph Canary[\"Canary (5% → 20% → 100%)\"]\n        LB2[Load Balancer] -->|95%| Stable[Stable v1]\n        LB2 -->|5%| Canary2[Canary v2]\n    end\n```"
        }
      ],
      "references": [
        {
          "label": "Docker containers",
          "url": "https://docs.docker.com/learn/content/what-is-a-container/"
        },
        {
          "label": "Dockerfile best practices",
          "url": "https://docs.docker.com/develop/develop-images/dockerfile_best-practices/"
        },
        {
          "label": "Kubernetes components",
          "url": "https://kubernetes.io/docs/concepts/overview/components/"
        },
        {
          "label": "Kubernetes workloads",
          "url": "https://kubernetes.io/docs/concepts/workloads/"
        },
        {
          "label": "Kubernetes probes",
          "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"
        },
        {
          "label": "Resource management",
          "url": "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/"
        },
        {
          "label": "HPA documentation",
          "url": "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/"
        },
        {
          "label": "Kubernetes deployments",
          "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Docker & Kubernetes visual model",
          "diagram": "../diagrams/kubernetes-runtime.html",
          "nodes": [
            {
              "id": "user",
              "label": "User Traffic",
              "sublabel": "HTTPS",
              "explanation": "Traffic enters the cluster through ingress or a cloud load balancer.",
              "type": "external"
            },
            {
              "id": "ingress",
              "label": "Ingress / Gateway",
              "sublabel": "TLS + routing",
              "explanation": "Ingress routes external traffic to cluster services.",
              "type": "security"
            },
            {
              "id": "svc",
              "label": "Service",
              "sublabel": "stable virtual IP",
              "explanation": "A Service provides stable discovery and load balancing across pod endpoints.",
              "type": "messagebus"
            },
            {
              "id": "pods",
              "label": "Application Pods",
              "sublabel": "ephemeral replicas",
              "explanation": "Pods are ephemeral workload units scheduled across nodes.",
              "type": "backend"
            },
            {
              "id": "nodes",
              "label": "Worker Nodes",
              "sublabel": "compute capacity",
              "explanation": "Nodes provide CPU, memory, networking, and container runtime capacity.",
              "type": "cloud"
            },
            {
              "id": "control",
              "label": "Control Plane",
              "sublabel": "API + scheduler + controllers",
              "explanation": "The control plane reconciles desired state: API server, etcd, scheduler, and controllers.",
              "type": "security"
            },
            {
              "id": "config",
              "label": "Config + Secrets",
              "sublabel": "externalized configuration",
              "explanation": "Configuration and secrets are injected into workloads without baking environment-specific values into images.",
              "type": "database"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "user",
          "label": "User Traffic",
          "sublabel": "HTTPS",
          "explanation": "Traffic enters the cluster through ingress or a cloud load balancer.",
          "type": "external"
        },
        {
          "id": "ingress",
          "label": "Ingress / Gateway",
          "sublabel": "TLS + routing",
          "explanation": "Ingress routes external traffic to cluster services.",
          "type": "security"
        },
        {
          "id": "svc",
          "label": "Service",
          "sublabel": "stable virtual IP",
          "explanation": "A Service provides stable discovery and load balancing across pod endpoints.",
          "type": "messagebus"
        },
        {
          "id": "pods",
          "label": "Application Pods",
          "sublabel": "ephemeral replicas",
          "explanation": "Pods are ephemeral workload units scheduled across nodes.",
          "type": "backend"
        },
        {
          "id": "nodes",
          "label": "Worker Nodes",
          "sublabel": "compute capacity",
          "explanation": "Nodes provide CPU, memory, networking, and container runtime capacity.",
          "type": "cloud"
        },
        {
          "id": "control",
          "label": "Control Plane",
          "sublabel": "API + scheduler + controllers",
          "explanation": "The control plane reconciles desired state: API server, etcd, scheduler, and controllers.",
          "type": "security"
        },
        {
          "id": "config",
          "label": "Config + Secrets",
          "sublabel": "externalized configuration",
          "explanation": "Configuration and secrets are injected into workloads without baking environment-specific values into images.",
          "type": "database"
        }
      ]
    },
    {
      "id": "database-caching",
      "title": "Database & Caching",
      "category": "core",
      "summary": "Indexes, transactions, MVCC, Redis, cache patterns, and query performance.",
      "sourcePath": "../database-caching.md",
      "diagram": "../diagrams/database-caching-path.html",
      "questions": [
        {
          "category": "General",
          "question": "B-tree vs hash index?",
          "answer": "B-tree supports equality and ordered range scans; hash indexes optimize equality lookups but do not preserve order. Most relational workloads therefore use B-tree-family indexes by default.",
          "references": [
            {
              "label": "PostgreSQL indexes",
              "url": "https://www.postgresql.org/docs/current/indexes-types.html"
            }
          ],
          "focus": "index"
        },
        {
          "category": "General",
          "question": "What is a covering index?",
          "answer": "It contains all columns needed by a query so the database can answer from the index without visiting the table heap. It can reduce IO but increases write and storage cost.",
          "references": [
            {
              "label": "Index-only scans",
              "url": "https://www.postgresql.org/docs/current/indexes-index-only-scans.html"
            }
          ],
          "focus": "index"
        },
        {
          "category": "General",
          "question": "Explain isolation levels.",
          "answer": "Isolation levels define which concurrency anomalies are possible, such as dirty reads, nonrepeatable reads, and phantoms. Stronger isolation improves correctness guarantees but can reduce concurrency or increase retries.",
          "references": [
            {
              "label": "PostgreSQL transaction isolation",
              "url": "https://www.postgresql.org/docs/current/transaction-iso.html"
            }
          ],
          "focus": "tx"
        },
        {
          "category": "General",
          "question": "Optimistic vs pessimistic locking?",
          "answer": "Pessimistic locking locks rows before update and fits high-contention critical sections; optimistic locking validates versions at commit time and works well when conflicts are rare.",
          "references": [
            {
              "label": "PostgreSQL explicit locking",
              "url": "https://www.postgresql.org/docs/current/explicit-locking.html"
            }
          ],
          "focus": "tx"
        },
        {
          "category": "General",
          "question": "What is MVCC?",
          "answer": "Multiversion concurrency control keeps multiple row versions so readers can use snapshots without blocking writers in the same way as naive locking. Cleanup such as vacuuming is required to remove dead versions.",
          "references": [
            {
              "label": "PostgreSQL MVCC",
              "url": "https://www.postgresql.org/docs/current/mvcc-intro.html"
            }
          ],
          "focus": "tx"
        },
        {
          "category": "General",
          "question": "Cache-aside vs write-through?",
          "answer": "Cache-aside populates on read misses and is simple but can be stale; write-through synchronously updates cache and database, improving consistency but adding write latency.",
          "references": [
            {
              "label": "AWS caching patterns",
              "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/caching.html"
            }
          ],
          "focus": "cache"
        },
        {
          "category": "General",
          "question": "Redis Sentinel vs Cluster?",
          "answer": "Sentinel provides high availability and failover for a primary-replica topology; Redis Cluster shards data across nodes for horizontal scaling. They solve different problems and can be compared only with topology in mind.",
          "references": [
            {
              "label": "Redis Sentinel",
              "url": "https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/"
            },
            {
              "label": "Redis Cluster",
              "url": "https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/"
            }
          ],
          "focus": "cache"
        },
        {
          "category": "General",
          "question": "When should you not add an index?",
          "answer": "Avoid indexes on small tables, low-selectivity predicates, or write-heavy columns where read benefit does not pay for write amplification, storage, and maintenance. Verify with execution plans.",
          "references": [
            {
              "label": "PostgreSQL index documentation",
              "url": "https://www.postgresql.org/docs/current/indexes.html"
            }
          ],
          "focus": "index"
        }
      ],
      "sections": [
        {
          "title": "SQL vs NoSQL",
          "body": "Choosing the right database is one of the most consequential architectural decisions. SQL databases model data as related tables and excel at enforcing consistency and answering ad-hoc queries via joins. NoSQL databases sacrifice query flexibility for one of: schema flexibility (MongoDB), massive write throughput (Cassandra), sub-millisecond access (Redis), or graph traversal (Neo4j). In practice, most systems use multiple databases — polyglot persistence — with each database handling the workload it's best at.\n\n| | SQL (Relational) | Document (MongoDB) | Column (Cassandra) | Key-Value (Redis) | Graph (Neo4j) |\n|---|---|---|---|---|---|\n| Schema | Fixed, enforced | Flexible / schema-less | Column families | None | Nodes + edges |\n| Transactions | Full ACID | Multi-doc ACID (4.0+) | Lightweight | Lua scripts | ACID |\n| Scaling | Vertical + read replicas | Horizontal | Horizontal-first | Horizontal (cluster) | Vertical |\n| Joins | Native | Avoided / $lookup | Not supported | N/A | Traversal |\n| Query | SQL | MQL / aggregation | CQL | Key-based | Cypher |\n| Best for | Complex queries, integrity | Variable-schema, docs | Time-series, write-heavy | Cache, sessions, counters | Social graphs, recommendations |\n\n**When to choose what:**\n- Complex transactions, relational integrity → **PostgreSQL / MySQL**\n- Variable-schema, nested documents, flexible queries → **MongoDB**\n- Time-series, massive write throughput → **Cassandra / ClickHouse**\n- Caching, sessions, rate limiting, pub/sub → **Redis**\n- Social/recommendation graphs → **Neo4j**\n- Full-text search → **Elasticsearch**"
        },
        {
          "title": "Indexes Deep Dive",
          "body": "An index is a separate data structure that the database maintains to speed up lookups, at the cost of additional storage and slightly slower writes (the index must be updated on every INSERT/UPDATE/DELETE). Without an index on a filter column, the database performs a sequential scan — reading every row. With an index, it can jump directly to the matching rows in O(log N) time. Choosing which columns to index (and in what combination) is one of the most impactful performance tuning activities.\n\n### B-Tree Index (Default)\n\nB-tree (Balanced Tree) is the default index structure in PostgreSQL, MySQL, Oracle.\n\n```\nB-Tree structure (height ~3-4 for millions of rows):\nRoot: [50 | 200]\n├── [10 | 30]    ← internal nodes contain keys\n│   ├── [1,5,9]  ← leaf nodes contain actual data pointers\n│   └── [11,25]\n└── [100 | 150]\n```\n\n**Properties:**\n- Self-balancing: all leaf nodes at same depth\n- O(log N) for point queries and range queries\n- Good for: `=`, `<`, `>`, `BETWEEN`, `LIKE 'prefix%'`\n- NOT good for: `LIKE '%suffix'`, full-text search\n\n### Hash Index\n\n- O(1) point lookup; does NOT support range queries\n- PostgreSQL supports hash indexes; MySQL InnoDB only B-tree\n- Good for: equality checks only (`=`)\n\n### Index Types in PostgreSQL\n\n| Type | Use Case |\n|---|---|\n| B-Tree | Default; equality and range queries |\n| Hash | Equality only, faster than B-tree for = |\n| GIN | Full-text search, arrays, JSONB |\n| GiST | Geometric types, full-text |\n| BRIN | Very large tables with natural ordering (time-series) |\n| Partial | `WHERE` clause in index — smaller, faster |\n\n### Composite Index & Leftmost Prefix Rule\n\n```sql\n-- Composite index: order MATTERS\nCREATE INDEX idx_orders ON orders(customer_id, status, created_at);\n\n-- Benefits from index (uses leftmost prefix):\nWHERE customer_id = 5                                          -- ✅\nWHERE customer_id = 5 AND status = 'PAID'                     -- ✅\nWHERE customer_id = 5 AND status = 'PAID' AND created_at > ?  -- ✅\n\n-- Does NOT benefit:\nWHERE status = 'PAID'                                          -- ❌ skips customer_id\nWHERE created_at > ?                                           -- ❌ skips first two\n```\n\n### Covering Index (Index-Only Scan)\n\n```sql\n-- All needed columns in index — avoids heap (table) lookup\nCREATE INDEX idx_covering ON orders(customer_id, status, total_amount);\n\nSELECT status, total_amount FROM orders WHERE customer_id = 5;\n-- → Index-Only Scan (no table access needed)\n```\n\n### Index Selectivity & Cardinality\n\n- **High cardinality** (many distinct values: user_id, email) → index is useful\n- **Low cardinality** (few distinct values: boolean, status with 3 values) → table scan often faster\n- Use `EXPLAIN ANALYZE` to verify query plan\n\n```sql\n-- Check index usage\nEXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 5;\n-- Look for: Index Scan, Bitmap Index Scan (good) vs Seq Scan (bad for selective queries)\n\n-- Check cardinality\nSELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id LIMIT 10;\n```\n\n### Partial Index\n\n```sql\n-- Index only active orders (not archived ones)\nCREATE INDEX idx_active_orders ON orders(customer_id, created_at)\nWHERE status != 'ARCHIVED';\n-- Smaller, faster, less maintenance overhead\n```\n\n### Clustered Index (Index-Organized Table)\n\nA **clustered index** (or index-organized table) stores the actual row data *inside* the B-tree leaf nodes, ordered by the index key. There can be only one clustered index per table because the physical row order on disk can only follow one sequence. In MySQL InnoDB, the primary key is always the clustered index. In PostgreSQL, `CLUSTER` reorders heap pages by an index, but it's a one-time operation (not maintained automatically).\n\n```sql\n-- MySQL InnoDB: PRIMARY KEY is always the clustered index\n-- Rows physically stored in PK order → PK lookups = no heap jump needed\nCREATE TABLE orders (\n    id BIGINT PRIMARY KEY,       -- clustered index: row data is HERE in the B-tree\n    customer_id BIGINT,\n    status VARCHAR(20),\n    total DECIMAL(10,2),\n    INDEX idx_customer (customer_id)  -- secondary index: stores PK (id) as pointer to row\n);\n\n-- PostgreSQL: CLUSTER command (one-time physical reorder)\nCLUSTER orders USING idx_orders_created_at;\n-- After CLUSTER: rows on disk are ordered by created_at\n-- Subsequent inserts disrupt order; must CLUSTER again periodically\n-- PROS: range scans on created_at become sequential reads → very fast\n-- CONS: one-time, not maintained; locks table during operation\n```\n\n**Key difference: clustered vs non-clustered:**\n- **Clustered (primary):** leaf node = actual row data. One I/O to get the row.\n- **Non-clustered (secondary):** leaf node = pointer to row (in PostgreSQL, the ctid; in MySQL, the PK value). Two I/Os: index lookup → then row fetch (unless it's a covering index)."
        },
        {
          "title": "Materialized Views & Advanced Views",
          "body": "A **regular view** is a stored query — it executes the underlying query every time you select from it. A **materialized view** pre-computes and stores the query result as a physical table that can be indexed. This trades storage and staleness for dramatically faster reads on complex aggregations, joins, or reporting queries that would otherwise take seconds.\n\n```sql\n-- Regular view: executes the full query on every SELECT\nCREATE VIEW order_summary AS\nSELECT customer_id,\n       COUNT(*)            AS total_orders,\n       SUM(total)          AS total_spent,\n       MAX(created_at)     AS last_order_date\nFROM orders\nGROUP BY customer_id;\n-- SELECT * FROM order_summary WHERE customer_id = 42;\n-- → runs the full GROUP BY on every call (slow for large tables)\n\n-- Materialized view: results stored as a physical table\nCREATE MATERIALIZED VIEW order_summary_mv AS\nSELECT customer_id,\n       COUNT(*)            AS total_orders,\n       SUM(total)          AS total_spent,\n       MAX(created_at)     AS last_order_date\nFROM orders\nGROUP BY customer_id\nWITH DATA;  -- populate immediately\n\n-- Can add indexes on the materialized view!\nCREATE INDEX ON order_summary_mv (customer_id);\n-- Now: SELECT * FROM order_summary_mv WHERE customer_id = 42; → index scan, microseconds\n```\n\n### Refreshing Materialized Views\n\n```sql\n-- Full refresh: recompute entire result (blocks reads during refresh)\nREFRESH MATERIALIZED VIEW order_summary_mv;\n\n-- Concurrent refresh: no read lock (requires a UNIQUE index)\nREFRESH MATERIALIZED VIEW CONCURRENTLY order_summary_mv;\n\n-- Automatic refresh: use a scheduled job or trigger\n-- PostgreSQL doesn't auto-refresh; options:\n-- 1. pg_cron extension: schedule REFRESH on interval\n-- 2. Trigger on base table: AFTER INSERT/UPDATE → REFRESH (careful: expensive if frequent writes)\n-- 3. Application-level: refresh after batch processing, at off-peak hours\n```\n\n### When to Use Materialized Views\n\n| Use Case | Regular View | Materialized View |\n|---|---|---|\n| Simple filter/join used occasionally | ✅ | Overkill |\n| Complex aggregation, used frequently | ❌ Slow | ✅ |\n| Reporting/dashboards with slight staleness OK | ❌ Slow | ✅ |\n| Real-time data required | ✅ (always fresh) | ❌ (stale between refreshes) |\n| Large table joins, analytics | ❌ Very slow | ✅ |\n\n**Practical examples where materialized views shine:**\n- Sales dashboard: total revenue per region per month\n- User activity summaries: messages sent, orders placed (for recommendations)\n- Search-friendly denormalization: pre-join product + category + brand for search index feed"
        },
        {
          "title": "EXPLAIN & Query Analysis",
          "body": "`EXPLAIN` shows the **query execution plan** the database chose — without actually running the query. `EXPLAIN ANALYZE` executes it and shows actual vs estimated row counts and actual timings. This is the primary tool for diagnosing slow queries and verifying that indexes are used.\n\n```sql\n-- EXPLAIN: show plan without executing\nEXPLAIN SELECT * FROM orders WHERE customer_id = 42 AND status = 'PENDING';\n\n-- EXPLAIN ANALYZE: execute + show actual stats (use on non-destructive queries)\nEXPLAIN ANALYZE\nSELECT o.id, o.total, c.name\nFROM orders o\nJOIN customers c ON o.customer_id = c.id\nWHERE o.status = 'PENDING'\nORDER BY o.created_at DESC\nLIMIT 20;\n```\n\n**Reading EXPLAIN output — what to look for:**\n\n```\nLimit  (cost=0.43..10.52 rows=20 width=48) (actual time=0.082..0.193 rows=20 loops=1)\n  -> Sort  (cost=... rows=1250 ...) (actual ... rows=1250 ...)\n      Sort Key: o.created_at DESC\n      Sort Method: quicksort  Memory: 285kB\n    -> Hash Join  (cost=... rows=1250 ...) (actual ... rows=1250 ...)\n        Hash Cond: (o.customer_id = c.id)\n        -> Index Scan using idx_orders_status on orders o\n              Index Cond: (status = 'PENDING')          ← index used ✅\n              Rows Removed by Filter: 0\n        -> Hash  (cost=... rows=5000 ...)\n            -> Seq Scan on customers c                  ← full scan ⚠️\n```\n\n| Node Type | Meaning | Good/Bad |\n|---|---|---|\n| `Seq Scan` | Full table scan (reads every row) | ⚠️ Bad on large tables |\n| `Index Scan` | Traverses B-tree, fetches rows from heap | ✅ Good for selective queries |\n| `Index Only Scan` | Reads from index only (covering index) | ✅ Best — no heap access |\n| `Bitmap Index Scan` | Uses index to build bitmap, then heap scan | ✅ Good for low-selectivity |\n| `Hash Join` | Build hash table from smaller set, probe with larger | ✅ Good for unsorted joins |\n| `Merge Join` | Join two sorted sets | ✅ Good when both sides sorted |\n| `Nested Loop` | For each row in outer, scan inner | ⚠️ Bad at scale; good with index on inner |\n| `Sort` | In-memory or disk sort | ⚠️ Watch for `Disk: xxxkB` → add index |\n\n**Key columns to check:**\n- `rows=N` (estimated) vs `actual rows=N`: large discrepancy → stale statistics → run `ANALYZE`\n- `cost=X..Y`: startup cost..total cost (planner units, not ms)\n- `actual time=X..Y ms`: real execution time per node\n- `loops=N`: how many times this node was executed (multiply by loops for total)\n\n```sql\n-- Fix stale statistics → recalculate cardinality estimates\nANALYZE orders;\nANALYZE customers;\n\n-- Force index use (rarely needed; trust the planner)\nSET enable_seqscan = OFF;  -- test only, not for production\n```\n\n**Common EXPLAIN findings and fixes:**\n\n| Finding | Root Cause | Fix |\n|---|---|---|\n| `Seq Scan` on large table | Missing index on filter column | `CREATE INDEX` |\n| High `rows removed by filter` | Index exists but not selective enough | Composite index or partial index |\n| `Sort` on large dataset | No index matching ORDER BY | Add index on sort column |\n| Estimated vs actual rows mismatch | Stale statistics | `ANALYZE` table |\n| `Nested Loop` with large outer | No index on join column | Index on join column |\n| `Hash Join` taking too long | Hash table spilling to disk | Increase `work_mem` |\n\n```sql\n-- Increase work_mem for expensive sort/hash operations (session-level)\nSET work_mem = '256MB';\nEXPLAIN ANALYZE SELECT ...; -- see if Sort/Hash switches to in-memory\nRESET work_mem;\n```"
        },
        {
          "title": "Transactions & Isolation",
          "body": "Transactions group multiple operations into a single atomic unit — either all succeed or all fail. Isolation controls what intermediate state one transaction can see from another that's running concurrently. Higher isolation levels prevent more anomalies but at the cost of more contention (locks or MVCC overhead). The default in most databases (READ COMMITTED) is a practical balance: prevents dirty reads but allows non-repeatable reads, which is acceptable for most web applications.\n\n### ACID Properties\n\n| Property | Meaning | Mechanism |\n|---|---|---|\n| **Atomicity** | All-or-nothing | Transaction log / undo log |\n| **Consistency** | Data remains valid (constraints hold) | Constraint checking |\n| **Isolation** | Concurrent transactions don't interfere | Locks or MVCC |\n| **Durability** | Committed data survives crashes | WAL (Write-Ahead Log) |\n\n### Isolation Levels & Anomalies\n\n| Level | Dirty Read | Non-Repeatable Read | Phantom Read | Implementation |\n|---|---|---|---|---|\n| READ UNCOMMITTED | ✅ possible | ✅ possible | ✅ possible | No locks |\n| READ COMMITTED | ❌ | ✅ possible | ✅ possible | Lock released after read |\n| REPEATABLE READ | ❌ | ❌ | ✅ possible (MySQL: ❌) | Lock held until commit |\n| SERIALIZABLE | ❌ | ❌ | ❌ | Predicate locks / SSI |\n\n**Anomaly definitions:**\n- **Dirty read:** Read uncommitted data from another transaction\n- **Non-repeatable read:** Same row read twice, different values (another tx committed between reads)\n- **Phantom read:** Same query returns different rows (rows added/deleted by another tx)\n- **Lost update:** Two transactions read-modify-write; one overwrites the other\n\n**Defaults:**\n- PostgreSQL: **READ COMMITTED** (default) — uses MVCC, no read locks\n- MySQL InnoDB: **REPEATABLE READ** — uses gap locks to prevent phantoms\n- SQL Server: READ COMMITTED (with RCSI snapshot by default in Azure SQL)\n\n### Locking vs Optimistic Concurrency\n\n```java\n// Pessimistic locking — SELECT FOR UPDATE\n@Lock(LockModeType.PESSIMISTIC_WRITE)\n@Query(\"SELECT p FROM Product p WHERE p.id = :id\")\nProduct findByIdForUpdate(@Param(\"id\") Long id);\n\n// Optimistic locking — @Version\n@Entity\npublic class Product {\n    @Version\n    private Long version; // auto-incremented; JPA throws OptimisticLockException on conflict\n}\n\n// Handle optimistic lock conflict\n@Retryable(value = OptimisticLockingFailureException.class, maxAttempts = 3)\npublic void updateStock(Long productId, int delta) {\n    Product p = repo.findById(productId).orElseThrow();\n    p.setStock(p.getStock() - delta);\n    repo.save(p); // throws if version changed since read\n}\n```"
        },
        {
          "title": "MVCC & PostgreSQL Concurrency",
          "body": "**Multi-Version Concurrency Control (MVCC)** is PostgreSQL's core concurrency mechanism. Instead of locking rows for reads, it maintains multiple versions of each row — old versions remain visible to transactions that started before the update. This means reads never block writes and writes never block reads, giving very high concurrent throughput. The trade-off is that old row versions accumulate and must be cleaned up by `VACUUM`.\n\n```\nHow PostgreSQL MVCC works:\nEach row has hidden columns: xmin (created by tx), xmax (deleted by tx)\n\nTX 100 inserts row: {xmin=100, xmax=null, data=\"Alice\"}\nTX 101 updates row: \n  - marks old: {xmin=100, xmax=101, data=\"Alice\"}  ← invisible to tx >= 101 after commit\n  - inserts new: {xmin=101, xmax=null, data=\"Alice Updated\"}\n\nTX 99 (started before 101): still sees {xmin=100, xmax=null, data=\"Alice\"}\nTX 102 (started after 101): sees {xmin=101, xmax=null, data=\"Alice Updated\"}\n```\n\n**Consequence:** `VACUUM` needed to clean dead tuples (old versions). `autovacuum` runs periodically. Table bloat is a concern for write-heavy tables.\n\n**Snapshot Isolation in PostgreSQL:**\n- Each transaction gets a snapshot at start (READ COMMITTED: per statement; REPEATABLE READ: per transaction)\n- No read locks needed — reads are always consistent without blocking\n\n### PostgreSQL Lock Types\n\nPostgreSQL has multiple lock granularities. Understanding them prevents accidental lock contention in production.\n\n| Lock Mode | Conflicts With | Acquired By |\n|---|---|---|\n| `ACCESS SHARE` | `ACCESS EXCLUSIVE` only | `SELECT` |\n| `ROW SHARE` | `EXCLUSIVE`, `ACCESS EXCLUSIVE` | `SELECT FOR UPDATE` |\n| `ROW EXCLUSIVE` | `SHARE`, `SHARE ROW EXCLUSIVE`, `EXCLUSIVE`, `ACCESS EXCLUSIVE` | `INSERT`, `UPDATE`, `DELETE` |\n| `SHARE` | `ROW EXCLUSIVE` and above | `CREATE INDEX` (non-concurrent) |\n| `EXCLUSIVE` | Everything except `ACCESS SHARE` | Rarely used directly |\n| `ACCESS EXCLUSIVE` | All locks | `DROP`, `TRUNCATE`, `LOCK TABLE` |\n\n**Row-level locks:**\n```sql\nSELECT * FROM orders WHERE id = 1 FOR UPDATE;           -- exclusive row lock (blocks other updates)\nSELECT * FROM orders WHERE id = 1 FOR SHARE;            -- shared row lock (allows other reads)\nSELECT * FROM orders WHERE id = 1 FOR UPDATE SKIP LOCKED; -- skip already-locked rows (queue processing)\nSELECT * FROM orders WHERE id = 1 FOR UPDATE NOWAIT;    -- fail immediately if locked (don't queue)\n```\n\n### Advisory Locks (Application-Level)\n\nAdvisory locks are explicit, application-controlled locks not tied to any row or table. They're perfect for distributed coordination tasks like \"only one scheduler runs at a time.\"\n\n```sql\n-- Session-level advisory lock: held until session ends or explicitly released\nSELECT pg_try_advisory_lock(12345);    -- returns true if acquired\nSELECT pg_advisory_unlock(12345);      -- release\n\n-- Transaction-level advisory lock: auto-released on COMMIT/ROLLBACK\nSELECT pg_try_advisory_xact_lock(42); -- returns true if acquired\n\n-- Practical use: distributed cron job — only one instance runs\n-- Each instance tries: SELECT pg_try_advisory_lock(hashtext('daily-report-job'))\n-- Winner runs the job; others skip\n```\n\n### Deadlock Detection in PostgreSQL\n\nPostgreSQL automatically detects deadlocks and kills one of the transactions (the one with less work done). The default deadlock detection timeout is 1 second (`deadlock_timeout`).\n\n```sql\n-- Session 1                        -- Session 2\nBEGIN;                               BEGIN;\nUPDATE accounts SET balance=balance-100 WHERE id=1;\n                                     UPDATE accounts SET balance=balance-50 WHERE id=2;\nUPDATE accounts SET balance=balance+100 WHERE id=2;  -- WAITS for Session 2\n                                     UPDATE accounts SET balance=balance+50 WHERE id=1;  -- WAITS for Session 1\n-- PostgreSQL detects cycle after deadlock_timeout (1s)\n-- Rolls back one transaction with: ERROR: deadlock detected\n```\n\n**Prevention:** always acquire locks in the same order across all code paths.\n\n### VACUUM and Table Bloat\n\n```sql\n-- Check for table bloat (dead tuples)\nSELECT relname, n_dead_tup, n_live_tup,\n       round(n_dead_tup * 100.0 / NULLIF(n_live_tup + n_dead_tup, 0), 2) AS dead_pct\nFROM pg_stat_user_tables\nORDER BY n_dead_tup DESC;\n\n-- Manual VACUUM (reclaims dead tuple space, updates visibility map)\nVACUUM orders;\n\n-- VACUUM FULL (rewrites table entirely — locks table, frees disk space back to OS)\nVACUUM FULL orders;  -- use only off-hours; causes brief downtime\n\n-- ANALYZE updates statistics used by query planner\nANALYZE orders;\n\n-- Check autovacuum activity\nSELECT relname, last_autovacuum, last_autoanalyze\nFROM pg_stat_user_tables\nWHERE relname = 'orders';\n```\n\n**When to tune autovacuum aggressively:**\n- Write-heavy tables (high UPDATE/DELETE rate)\n- Large tables where default triggers are too infrequent\n- Tables with visibility map issues (causes sequential scans instead of index-only scans)"
        },
        {
          "title": "Sharding & Replication",
          "body": "A single database node has finite resources. Replication creates read replicas that serve SELECT queries, relieving the primary of read pressure while also providing high availability failover. Sharding partitions data horizontally across multiple independent database nodes — each node owns a subset of the data. Replication improves read throughput and availability; sharding improves write throughput and storage capacity. They're complementary: production systems typically run each shard with its own replica set.\n\n### Replication\n\n```mermaid\nflowchart LR\n    Primary[(Primary\\nReads+Writes)] -->|WAL streaming| R1[(Replica 1\\nRead-only)]\n    Primary -->|WAL streaming| R2[(Replica 2\\nRead-only)]\n    App[Application] -->|writes + critical reads| Primary\n    App -->|read queries| R1 & R2\n```\n\n| | Synchronous | Asynchronous |\n|---|---|---|\n| Durability | No data loss | Possible lag (seconds) |\n| Write latency | Higher (waits for replica) | Lower |\n| Failover | Zero data loss | RPO > 0 |\n| Use case | Financial, critical data | Analytics reads, reporting |\n\n**Replication lag** → read-your-writes problem: write to primary, immediate read from replica might not see your write. Fix: route user's own reads to primary (session stickiness), or use synchronous replication.\n\n### Sharding Strategies\n\n| Strategy | How | Pros | Cons |\n|---|---|---|---|\n| **Range** | `user_id 0-1M → Shard1`, `1M-2M → Shard2` | Simple, range queries work | Hotspots if traffic skews to range |\n| **Hash** | `hash(user_id) % N → shard` | Even distribution | No range queries across shards |\n| **Directory** | Lookup table: `user_id → shard_id` | Flexible, any distribution | Lookup table becomes SPOF |\n| **Geo** | Users in US → US shard | Low latency for regional users | Uneven if regions have different sizes |\n| **Consistent Hashing** | Virtual nodes on ring | Minimal remapping on add/remove | More complex |\n\n**Cross-shard queries problem:**\n- Queries that need data from multiple shards require scatter-gather → expensive\n- Avoid: cross-shard joins, cross-shard transactions (use eventual consistency or denormalization)\n\n### Consistent Hashing Deep Dive\n\n```\nRing (0 to 2^32):\nNodes placed at multiple virtual positions (vnodes):\n  Node A: positions 10, 45, 80\n  Node B: positions 25, 60, 95\n  Node C: positions 35, 75, 15\n\nKey 27 → clockwise → Node B (at 60)\nKey 50 → clockwise → Node B (at 60)\nKey 72 → clockwise → Node C (at 75)\n\nRemove Node B: only keys in B's ranges remapped to next node\nAdd Node D: only some ranges from neighbors remapped\n```\n\n**Why vnodes?** Avoids hot spots when a node has disproportionate range. Standard: 150-256 vnodes/node.\n\n### Read Replicas for Scale\n\n```sql\n-- Spring Data JPA: route reads to replica\n@Transactional(readOnly = true)\npublic List<Order> findByCustomer(Long customerId) {\n    return orderRepo.findByCustomerId(customerId);\n}\n-- @Transactional(readOnly=true) + AbstractRoutingDataSource → route to replica\n```"
        },
        {
          "title": "Caching Strategies",
          "body": "Caching is a copy of data stored in faster storage to avoid re-computing or re-fetching it. The critical design question is *who is responsible for populating the cache* and *when does the cache become stale*. Cache-aside puts the application in control (explicit load on miss, explicit invalidation on write). Write-through keeps the cache always current but doubles write latency. Write-behind accelerates writes but risks losing un-flushed data. The right choice depends on the consistency requirements and write/read ratio of your use case.\n\n### Cache-Aside (Lazy Loading) — Most Common\n\n```mermaid\nflowchart LR\n    App -->|1 GET key| Cache[(Redis)]\n    Cache -->|miss| App\n    App -->|2 query| DB[(Database)]\n    DB -->|result| App\n    App -->|3 SET key,value,TTL| Cache\n    Cache -->|future hit| App\n```\n\n```java\n// Spring @Cacheable implements cache-aside\n@Cacheable(value = \"products\", key = \"#id\", unless = \"#result == null\")\npublic Product getProduct(Long id) {\n    return repo.findById(id).orElse(null);\n}\n\n@CacheEvict(value = \"products\", key = \"#product.id\")\npublic Product updateProduct(Product product) {\n    return repo.save(product);\n}\n```\n\n### Write-Through\n\nWrite to cache and DB synchronously. Cache never stale, but doubles write latency. Use for: read-heavy, consistency critical.\n\n### Write-Behind (Write-Back)\n\nWrite to cache immediately, flush to DB asynchronously. Lower write latency, risk of data loss on cache crash. Use for: write-heavy, can tolerate slight delay.\n\n### Cache Stampede (Thundering Herd) Prevention\n\n```java\n// Problem: many threads miss cache simultaneously → DB overloaded\n// Solution 1: probabilistic early expiration\npublic Product getWithPER(Long id) {\n    CachedValue v = cache.get(id);\n    if (v == null || shouldEarlyRefresh(v)) {\n        // only one thread fetches, others wait\n        return fetchAndCache(id);\n    }\n    return v.value();\n}\n\n// Solution 2: Redis lock (mutex)\npublic Product getWithLock(Long id) {\n    String key = \"product:\" + id;\n    Product cached = redis.get(key);\n    if (cached != null) return cached;\n\n    String lockKey = \"lock:\" + key;\n    if (redis.setnx(lockKey, \"1\", Duration.ofSeconds(10))) {\n        try {\n            Product p = db.findById(id);\n            redis.set(key, p, Duration.ofMinutes(5));\n            return p;\n        } finally {\n            redis.del(lockKey);\n        }\n    } else {\n        Thread.sleep(50); // wait and retry\n        return getWithLock(id);\n    }\n}\n```\n\n### Cache Eviction Policies\n\n| Policy | Description | Best For |\n|---|---|---|\n| **LRU** (Least Recently Used) | Evict oldest accessed item | General purpose |\n| **LFU** (Least Frequently Used) | Evict least accessed item | Skewed access patterns |\n| **TTL** | Evict after time expires | Time-sensitive data |\n| **FIFO** | Evict oldest inserted item | Queue-like workloads |\n| **Random** | Evict randomly | Simple, when access pattern unknown |\n\nRedis default: **LRU** (configurable per policy)."
        },
        {
          "title": "Redis Deep Dive",
          "body": "Redis is an in-memory data structure server — not just a cache. Its power comes from offering the right data structure for each problem: Strings for counters and simple values, Sorted Sets for leaderboards and rate limiting, Streams for event queues, HyperLogLog for cardinality estimates. All operations are single-threaded (in the command execution layer), which makes them atomic — a critical property for rate limiting, distributed locks, and session management without complex concurrency logic.\n\n### Data Structures & Use Cases\n\n| Structure | Commands | Use Case |\n|---|---|---|\n| **String** | GET, SET, INCR, EXPIRE | Cache, counters, sessions |\n| **Hash** | HGET, HSET, HGETALL | User profile, shopping cart |\n| **List** | LPUSH, RPOP, LRANGE | Message queue, activity feed |\n| **Set** | SADD, SMEMBERS, SINTER | Unique visitors, tags, follows |\n| **Sorted Set** | ZADD, ZRANGE, ZREVRANK | Leaderboard, rate limiting, priority queue |\n| **HyperLogLog** | PFADD, PFCOUNT | Approximate unique count (~1.5% error) |\n| **Stream** | XADD, XREAD, XGROUP | Message queue with consumer groups (Kafka-lite) |\n| **Bitmap** | SETBIT, BITCOUNT | Feature flags, daily active users |\n\n```java\n// Sorted Set — leaderboard\nredisTemplate.opsForZSet().add(\"leaderboard\", \"alice\", 1500.0);\nredisTemplate.opsForZSet().add(\"leaderboard\", \"bob\", 2100.0);\n// Top 10\nSet<String> top10 = redisTemplate.opsForZSet()\n    .reverseRange(\"leaderboard\", 0, 9);\n\n// Rate limiting with Sorted Set (sliding window)\n// Add current timestamp, remove old ones, count\nString key = \"rate:\" + userId;\nlong now = System.currentTimeMillis();\nredisTemplate.opsForZSet().removeRangeByScore(key, 0, now - 60_000); // remove >1min old\nredisTemplate.opsForZSet().add(key, String.valueOf(now), now);\nlong count = redisTemplate.opsForZSet().zCard(key);\nif (count > 100) throw new RateLimitExceededException();\n\n// Hash — user session\nredisTemplate.opsForHash().put(\"session:\" + token, \"userId\", userId.toString());\nredisTemplate.opsForHash().put(\"session:\" + token, \"role\", \"ADMIN\");\nredisTemplate.expire(\"session:\" + token, Duration.ofHours(1));\n```\n\n### Distributed Lock with Redisson\n\n```java\nRLock lock = redisson.getLock(\"lock:order:\" + orderId);\nboolean acquired = lock.tryLock(5, 30, TimeUnit.SECONDS); // wait 5s, expire 30s\nif (!acquired) throw new LockAcquisitionException(\"...\");\ntry {\n    // critical section\n    processOrder(orderId);\n} finally {\n    lock.unlock();\n}\n```\n\n**Why not SETNX alone?** No automatic expiry on crash, no atomic acquire+expiry. Redisson uses Lua scripts for atomicity and Watchdog thread to extend TTL while held.\n\n### Redis Persistence\n\n| Mode | How | Data Loss Risk | Use Case |\n|---|---|---|---|\n| **RDB** | Periodic snapshot (BGSAVE) | Last snapshot's data | Cache (acceptable loss) |\n| **AOF** | Log every write command | Minimal (last second) | Durable sessions |\n| **AOF + RDB** | Both | Near zero | Critical data |\n| **No persistence** | In-memory only | All data on restart | Pure ephemeral cache |\n\n### Redis Cluster vs Sentinel\n\n| | Redis Sentinel | Redis Cluster |\n|---|---|---|\n| Purpose | HA (failover) for single shard | Horizontal sharding + HA |\n| Sharding | No | Yes (16384 hash slots) |\n| Min nodes | 3 sentinels + 1 primary | 6 (3 primary + 3 replica) |\n| Client support | Simple | Cluster-aware client needed |\n| Use when | One dataset, HA needed | Dataset > single node RAM |\n\n### Spring Boot Redis Config\n\n```yaml\nspring:\n  cache:\n    type: redis\n  data:\n    redis:\n      host: localhost\n      port: 6379\n      timeout: 2000ms\n      lettuce:\n        pool:\n          max-active: 20\n          max-idle: 10\n          min-idle: 5\n```\n\n```java\n@Configuration\n@EnableCaching\npublic class CacheConfig {\n    @Bean\n    public RedisCacheConfiguration cacheConfig() {\n        return RedisCacheConfiguration.defaultCacheConfig()\n            .entryTtl(Duration.ofMinutes(30))\n            .disableCachingNullValues()\n            .serializeValuesWith(\n                RedisSerializationContext.SerializationPair.fromSerializer(\n                    new GenericJackson2JsonRedisSerializer()\n                )\n            );\n    }\n}\n```"
        },
        {
          "title": "Database Selection Guide",
          "body": "```mermaid\nflowchart TD\n    Start([What is your primary need?]) --> Q1{Structured relational\\ndata with complex queries?}\n    Q1 -->|Yes| SQL[PostgreSQL / MySQL]\n    Q1 -->|No| Q2{High write throughput\\nor time-series?}\n    Q2 -->|Yes| COL[Cassandra / ClickHouse / TimescaleDB]\n    Q2 -->|No| Q3{Variable schema\\nor nested documents?}\n    Q3 -->|Yes| DOC[MongoDB / DynamoDB]\n    Q3 -->|No| Q4{Cache / sessions\\nor rate limiting?}\n    Q4 -->|Yes| KV[Redis / Memcached]\n    Q4 -->|No| Q5{Full-text search?}\n    Q5 -->|Yes| SEARCH[Elasticsearch / OpenSearch]\n    Q5 -->|No| GRAPH[Neo4j / graph data]\n```\n\n### N+1 Query Problem (ORM)\n\n```java\n// BAD: 1 query to fetch orders + N queries for each customer\nList<Order> orders = orderRepo.findAll();\norders.forEach(o -> System.out.println(o.getCustomer().getName())); // N lazy loads\n\n// GOOD: JOIN FETCH — 1 query\n@Query(\"SELECT o FROM Order o JOIN FETCH o.customer WHERE o.status = :status\")\nList<Order> findWithCustomer(@Param(\"status\") OrderStatus status);\n\n// OR: @EntityGraph\n@EntityGraph(attributePaths = {\"customer\", \"items\"})\nList<Order> findByStatus(OrderStatus status);\n\n// OR: @BatchSize (multiple batches instead of N queries)\n@BatchSize(size = 50)\n@OneToMany\nprivate List<OrderItem> items;\n```\n\n### Connection Pool Sizing (HikariCP)\n\n```yaml\nspring:\n  datasource:\n    hikari:\n      maximum-pool-size: 10       # = CPU cores * 2 (I/O-heavy) or CPU cores (compute-heavy)\n      minimum-idle: 5\n      connection-timeout: 30000   # 30s before throwing exception\n      idle-timeout: 600000        # 10min before closing idle connection\n      max-lifetime: 1800000       # 30min — rotate to prevent stale connections\n```\n\n**Formula:** `pool_size = (core_count * 2) + effective_spindle_count`  \nFor most web apps: 5-20 connections per instance is usually sufficient. More connections ≠ more performance (DB has its own limits)."
        }
      ],
      "references": [
        {
          "label": "PostgreSQL indexes",
          "url": "https://www.postgresql.org/docs/current/indexes-types.html"
        },
        {
          "label": "Index-only scans",
          "url": "https://www.postgresql.org/docs/current/indexes-index-only-scans.html"
        },
        {
          "label": "PostgreSQL transaction isolation",
          "url": "https://www.postgresql.org/docs/current/transaction-iso.html"
        },
        {
          "label": "PostgreSQL explicit locking",
          "url": "https://www.postgresql.org/docs/current/explicit-locking.html"
        },
        {
          "label": "PostgreSQL MVCC",
          "url": "https://www.postgresql.org/docs/current/mvcc-intro.html"
        },
        {
          "label": "AWS caching patterns",
          "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/caching.html"
        },
        {
          "label": "Redis Sentinel",
          "url": "https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/"
        },
        {
          "label": "Redis Cluster",
          "url": "https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/"
        },
        {
          "label": "PostgreSQL index documentation",
          "url": "https://www.postgresql.org/docs/current/indexes.html"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Database & Caching visual model",
          "diagram": "../diagrams/database-caching-path.html",
          "nodes": [
            {
              "id": "app",
              "label": "Application",
              "sublabel": "read / write",
              "explanation": "Applications need low-latency reads and correct durable writes.",
              "type": "external"
            },
            {
              "id": "cache",
              "label": "Redis Cache",
              "sublabel": "hot data",
              "explanation": "Cache serves hot reads and can hold ephemeral shared state.",
              "type": "database"
            },
            {
              "id": "db",
              "label": "PostgreSQL Primary",
              "sublabel": "durable writes",
              "explanation": "The primary database owns transactional writes and constraints.",
              "type": "database"
            },
            {
              "id": "index",
              "label": "Indexes",
              "sublabel": "B-tree + covering",
              "explanation": "Indexes reduce IO for selective access paths but increase write cost.",
              "type": "database"
            },
            {
              "id": "replica",
              "label": "Read Replica",
              "sublabel": "read scaling",
              "explanation": "Replicas offload reads but introduce replication lag.",
              "type": "database"
            },
            {
              "id": "tx",
              "label": "MVCC + Locks",
              "sublabel": "isolation control",
              "explanation": "Transactions use MVCC, locks, and isolation levels to preserve correctness.",
              "type": "security"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "app",
          "label": "Application",
          "sublabel": "read / write",
          "explanation": "Applications need low-latency reads and correct durable writes.",
          "type": "external"
        },
        {
          "id": "cache",
          "label": "Redis Cache",
          "sublabel": "hot data",
          "explanation": "Cache serves hot reads and can hold ephemeral shared state.",
          "type": "database"
        },
        {
          "id": "db",
          "label": "PostgreSQL Primary",
          "sublabel": "durable writes",
          "explanation": "The primary database owns transactional writes and constraints.",
          "type": "database"
        },
        {
          "id": "index",
          "label": "Indexes",
          "sublabel": "B-tree + covering",
          "explanation": "Indexes reduce IO for selective access paths but increase write cost.",
          "type": "database"
        },
        {
          "id": "replica",
          "label": "Read Replica",
          "sublabel": "read scaling",
          "explanation": "Replicas offload reads but introduce replication lag.",
          "type": "database"
        },
        {
          "id": "tx",
          "label": "MVCC + Locks",
          "sublabel": "isolation control",
          "explanation": "Transactions use MVCC, locks, and isolation levels to preserve correctness.",
          "type": "security"
        }
      ]
    },
    {
      "id": "messaging-event-driven",
      "title": "Messaging & Events",
      "category": "core",
      "summary": "Kafka, queues, delivery semantics, outbox, DLQ, schema evolution, and event sourcing.",
      "sourcePath": "../messaging-event-driven.md",
      "diagram": "../diagrams/event-driven-pipeline.html",
      "questions": [
        {
          "category": "General",
          "question": "Queue vs pub/sub vs stream?",
          "answer": "Queues distribute work to competing consumers, pub/sub broadcasts messages to subscribers, and streams retain ordered events for replay and consumer-position tracking.",
          "references": [
            {
              "label": "Kafka documentation",
              "url": "https://kafka.apache.org/documentation/"
            }
          ],
          "focus": "consumer"
        },
        {
          "category": "General",
          "question": "Kafka partition guarantees what?",
          "answer": "Kafka preserves order within a partition, not across the whole topic. Partitions are the unit of parallelism and determine ordering, consumer concurrency, and key affinity.",
          "references": [
            {
              "label": "Kafka design",
              "url": "https://kafka.apache.org/documentation/#design"
            }
          ],
          "focus": "broker"
        },
        {
          "category": "General",
          "question": "At-least-once vs exactly-once?",
          "answer": "At-least-once delivery can duplicate messages and requires idempotent consumers. Exactly-once semantics use producer idempotence and transactions within defined Kafka boundaries, but downstream side effects still need care.",
          "references": [
            {
              "label": "Kafka semantics",
              "url": "https://kafka.apache.org/documentation/#semantics"
            }
          ],
          "focus": "consumer"
        },
        {
          "category": "General",
          "question": "How implement idempotent consumers?",
          "answer": "Store a unique event or idempotency key with the result of processing, enforce uniqueness transactionally where possible, and treat duplicates as already processed.",
          "references": [
            {
              "label": "Kafka producer idempotence",
              "url": "https://kafka.apache.org/documentation/#producerconfigs_enable.idempotence"
            }
          ],
          "focus": "consumer"
        },
        {
          "category": "General",
          "question": "What problem does the Outbox pattern solve?",
          "answer": "It avoids dual-write inconsistency by writing state and an outbox event in one database transaction, then publishing the outbox asynchronously to the broker.",
          "references": [
            {
              "label": "Outbox pattern",
              "url": "https://microservices.io/patterns/data/transactional-outbox.html"
            }
          ],
          "focus": "outbox"
        },
        {
          "category": "General",
          "question": "What is a dead-letter queue?",
          "answer": "A DLQ stores messages that cannot be processed after configured retries, preserving them for diagnosis and replay without blocking the main flow forever.",
          "references": [
            {
              "label": "AWS DLQ guidance",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html"
            }
          ],
          "focus": "dlq"
        },
        {
          "category": "General",
          "question": "Why use schema registry?",
          "answer": "It centralizes schemas and compatibility rules so producers and consumers can evolve events without breaking each other silently. Compatibility mode must match the evolution strategy.",
          "references": [
            {
              "label": "Confluent Schema Registry",
              "url": "https://docs.confluent.io/platform/current/schema-registry/index.html"
            }
          ],
          "focus": "schema"
        },
        {
          "category": "General",
          "question": "Event Sourcing vs event-driven architecture?",
          "answer": "Event-driven architecture uses events for integration; event sourcing uses events as the authoritative state history. They often appear together but are not synonymous.",
          "references": [
            {
              "label": "Event sourcing pattern",
              "url": "https://microservices.io/patterns/data/event-sourcing.html"
            }
          ],
          "focus": "service"
        }
      ],
      "sections": [
        {
          "title": "Core Concepts",
          "body": "Understanding the vocabulary of event-driven architecture is essential before diving into implementation. A **command** is a request to do something — it can be rejected. An **event** is a statement that something *already happened* — it's an immutable fact. This distinction changes how you design systems: commands are targeted at one receiver (the one responsible for executing it), while events are broadcast — any interested consumer can react. The third primitive, **query**, carries no side effects and is used in the Request/Reply pattern. Getting these right determines whether your architecture communicates intent clearly.\n\n### Commands vs Events\n\n| | Command | Event |\n|---|---|---|\n| Meaning | \"Do this\" — directive | \"This happened\" — fact |\n| Direction | Targeted (one receiver) | Broadcast (any consumer) |\n| Coupling | Sender knows receiver | Sender doesn't know consumers |\n| Naming | Imperative: `ProcessPayment` | Past tense: `PaymentProcessed` |\n| Failure | Sender must handle | Consumer's responsibility |\n| Example | `ReserveInventory` | `InventoryReserved` |\n\n### Message vs Event vs Query\n\n- **Message** — generic data unit; can be command, event, or query\n- **Event** — notification that something happened; immutable fact\n- **Query** — request for data; no side effects (e.g., Request/Reply pattern)\n\n### Queues vs Pub/Sub vs Streams\n\n```mermaid\nflowchart LR\n    subgraph Queue[\"Queue (Point-to-Point)\"]\n        P1[Producer] -->|message| Q[(Queue)] --> C1[Consumer\\none at a time]\n    end\n    subgraph PubSub[\"Pub/Sub (Fan-out)\"]\n        P2[Publisher] -->|message| T[(Topic)] --> C2[Subscriber A]\n        T --> C3[Subscriber B]\n    end\n    subgraph Stream[\"Stream (Log-based)\"]\n        P3[Producer] -->|event| S[(Retained Log\\noffset-based)] --> CG1[Consumer Group 1]\n        S --> CG2[Consumer Group 2]\n    end\n```\n\n| Model | Consumed by | Replay | Storage | Examples |\n|---|---|---|---|---|\n| Queue | One consumer | No | Deleted after ack | RabbitMQ, SQS, ActiveMQ |\n| Pub/Sub | All subscribers | No | Transient | SNS, Redis Pub/Sub, GCP Pub/Sub |\n| Stream | Consumer groups | Yes — any offset | Retained log | Kafka, Kinesis, Pulsar |"
        },
        {
          "title": "Message Queues vs Event Brokers",
          "body": "The fundamental difference between a message queue (RabbitMQ, SQS) and an event broker (Kafka, Kinesis) is **retention**. In a queue, messages are deleted after a consumer acknowledges them — they're transient task dispatchers. In an event broker, events are written to a durable, ordered log and retained for a configurable period (hours, days, or forever). This retention enables **replay** (a new service can re-read all historical events), **multiple consumer groups** (each reading independently at their own pace), and **time-travel debugging**. Choose a queue when you need simple task distribution; choose Kafka when events are the source of truth.\n\n| Feature | RabbitMQ / SQS | Apache Kafka |\n|---|---|---|\n| Storage model | Message deleted after consumption | Retained log (configurable TTL or size) |\n| Replay | Not possible | Yes — seek to any offset |\n| Ordering | Per queue | Per partition |\n| Throughput | Thousands/sec | Millions/sec |\n| Consumer model | Push (broker pushes to consumer) | Pull (consumer polls) |\n| Routing | Exchange + binding rules | Topic + partition key |\n| Use case | Task queues, work distribution, RPC | Event streaming, audit, analytics, CDC |\n| Horizontal scale | Clustering | Partitions across brokers |\n\n**When to choose RabbitMQ:** Complex routing logic, task queues, legacy systems, simpler ops.  \n**When to choose Kafka:** High throughput, event replay, multiple consumer groups reading same data, event sourcing."
        },
        {
          "title": "Kafka Deep Dive",
          "body": "Kafka's architecture is built around three key ideas. First, **topics are split into partitions** — each partition is an ordered, append-only log that can be hosted on a different broker, enabling horizontal scaling. Second, **consumer groups** allow the same topic to be consumed by multiple independent logical consumers simultaneously, each maintaining its own offset. Third, **replication** (ISR — In-Sync Replicas) ensures durability: a message is only acknowledged to the producer after all in-sync replicas have written it. Together these make Kafka both highly available and scalable.\n\n### Architecture\n\n```mermaid\nflowchart TD\n    subgraph Producers\n        P1[Service A]\n        P2[Service B]\n    end\n    subgraph KafkaCluster[\"Kafka Cluster (3 Brokers)\"]\n        B1[Broker 1\\nLeader P0,P2]\n        B2[Broker 2\\nLeader P1]\n        B3[Broker 3\\nFollower]\n        ZK[ZooKeeper / KRaft]\n        B1 <-->|replication| B2\n        B1 <-->|replication| B3\n        ZK --- B1 & B2 & B3\n    end\n    subgraph ConsumerGroups\n        CGA[\"Group A (Service X)\\n1 consumer / partition\"]\n        CGB[\"Group B (Service Y)\\nindependent offsets\"]\n    end\n    P1 & P2 -->|partition key| B1 & B2\n    B1 & B2 --> CGA & CGB\n```\n\n### Core Concepts\n\n| Concept | Description |\n|---|---|\n| **Topic** | Logical channel; split into partitions for parallelism |\n| **Partition** | Ordered, immutable, append-only log; unit of parallelism |\n| **Offset** | Position of a message within a partition (monotonically increasing) |\n| **Consumer Group** | Logical subscriber; each partition assigned to exactly one consumer in a group |\n| **Leader/Follower** | Each partition has one leader (handles reads/writes) and N followers (replicas) |\n| **ISR** | In-Sync Replicas — followers that are caught up; leader waits for ISR acks |\n| **Retention** | Messages kept by time (`log.retention.hours`) or size (`log.retention.bytes`) |\n| **Compaction** | Keep only the latest value per key (useful for state topics) |\n\n### Partition Assignment & Ordering\n\n- **Ordering guaranteed only within a partition** — not across partitions\n- Use the same partition key (e.g., `orderId`) to ensure all events for an entity go to the same partition\n- Default partitioner: `hash(key) % numPartitions`\n- No key → round-robin across partitions\n\n```java\n// Producer with explicit partition key\nProducerRecord<String, OrderEvent> record = new ProducerRecord<>(\n    \"orders\",\n    order.getId(),   // partition key — all events for same order → same partition\n    orderEvent\n);\nproducer.send(record, (metadata, ex) -> {\n    if (ex != null) log.error(\"Failed\", ex);\n    else log.info(\"Sent to partition {} offset {}\", metadata.partition(), metadata.offset());\n});\n```\n\n### Consumer Group Rebalancing\n\n- Adding/removing consumers triggers a **rebalance** (brief pause)\n- **Cooperative Incremental Rebalance** (Kafka 2.4+) avoids stop-the-world\n- `max.poll.interval.ms` — max time between polls before consumer is considered dead\n- `session.timeout.ms` — heartbeat timeout\n\n```java\n// Spring Kafka consumer\n@KafkaListener(topics = \"orders\", groupId = \"order-processor\",\n               concurrency = \"3\") // one thread per partition up to 3\npublic void consume(ConsumerRecord<String, OrderEvent> record,\n                    Acknowledgment ack) {\n    try {\n        orderService.process(record.value());\n        ack.acknowledge(); // manual commit after successful processing\n    } catch (RetryableException e) {\n        // don't ack — will be redelivered\n        throw e;\n    }\n}\n```\n\n### Producer Reliability Settings\n\n```yaml\n# application.yml\nspring:\n  kafka:\n    producer:\n      acks: all          # wait for all ISR to acknowledge (strongest guarantee)\n      retries: 3\n      properties:\n        enable.idempotence: true         # exactly-once semantics at producer level\n        max.in.flight.requests.per.connection: 5  # safe with idempotence=true\n        linger.ms: 5                     # batch for 5ms before sending\n        batch-size: 32768                # 32KB batch\n    consumer:\n      auto-offset-reset: earliest        # start from beginning if no committed offset\n      enable-auto-commit: false          # manual commit for at-least-once\n      max-poll-records: 500\n```\n\n### Kafka Transactions (Exactly-Once)\n\n```java\n// Producer transaction — write to multiple partitions atomically\nproducer.initTransactions();\ntry {\n    producer.beginTransaction();\n    producer.send(new ProducerRecord<>(\"orders\", key, event1));\n    producer.send(new ProducerRecord<>(\"audit\", key, event2));\n    producer.sendOffsetsToTransaction(offsets, consumerGroupMetadata);\n    producer.commitTransaction();\n} catch (ProducerFencedException | OutOfOrderSequenceException e) {\n    producer.close(); // fatal — cannot recover\n} catch (KafkaException e) {\n    producer.abortTransaction();\n}\n```\n\n### Lag Monitoring\n\n- **Consumer lag** = latest offset − committed offset per partition\n- High lag → consumers can't keep up → scale out consumers or optimize processing\n- Monitor with: `kafka-consumer-groups.sh --describe`, Kafka Exporter + Prometheus, Burrow"
        },
        {
          "title": "Delivery Guarantees & Idempotency",
          "body": "Understanding delivery guarantees is critical for building reliable event-driven systems. **At-most-once** (commit offset before processing) risks losing messages on crash — acceptable for metrics or logs. **At-least-once** (commit after processing) may duplicate — acceptable for most business events if consumers are idempotent. **Exactly-once** is achievable with Kafka transactions but adds complexity and latency. In practice, the standard production approach is **at-least-once delivery + idempotent consumer** — simpler than exactly-once, and idempotency protects against duplicates naturally.\n\n| Guarantee | How | Risk | Use Case |\n|---|---|---|---|\n| At-most-once | Commit offset before processing | Message loss on crash | Metrics, logs where loss is acceptable |\n| At-least-once | Commit offset after processing | Duplicate delivery | Most business events (handle with idempotency) |\n| Exactly-once | Kafka transactions + idempotent producer | Complexity, performance cost | Financial transactions, inventory |\n\n**Standard approach:** at-least-once + idempotent consumers.\n\n```java\n// Idempotent consumer — database-level deduplication\n@Transactional\npublic void processPayment(PaymentEvent event) {\n    // Unique constraint on event_id prevents duplicate processing\n    if (outboxRepo.existsByEventId(event.getId())) {\n        log.warn(\"Duplicate event {}, skipping\", event.getId());\n        return;\n    }\n    paymentService.execute(event);\n    // Mark as processed\n    processedEventRepo.save(new ProcessedEvent(event.getId(), Instant.now()));\n}\n\n// Or: INSERT ... ON CONFLICT DO NOTHING (PostgreSQL)\n// INSERT INTO payments (event_id, amount, ...) VALUES (?, ?, ...)\n// ON CONFLICT (event_id) DO NOTHING\n```\n\n### Idempotency Key Pattern\n\nFor HTTP APIs that trigger events:\n\n```\nPOST /payments\nIdempotency-Key: uuid-v4-from-client\n\nServer: stores (idempotency_key → response) in Redis/DB\n  - First request: process + store result\n  - Duplicate: return stored result without reprocessing\n```"
        },
        {
          "title": "Schema Management",
          "body": "In event-driven systems, the producer and consumer are decoupled in time — they may not even be deployed together. This makes **schema management** critical: if a producer changes the event structure without coordination, it can silently break consumers that are still running the old version. Schema Registry solves this by acting as a central contract repository. Before publishing, the producer registers its schema and gets a `schema_id`. The message payload includes this ID (4 bytes prefix). Consumers fetch the schema by ID and deserialize accordingly. **Avro** is the standard format — compact binary, schema embedded in the registry, not in every message.\n\n### Schema Registry (Confluent / AWS Glue)\n\nPrevents breaking schema changes from crashing consumers.\n\n```mermaid\nsequenceDiagram\n    participant P as Producer\n    participant SR as Schema Registry\n    participant K as Kafka\n    participant C as Consumer\n\n    P->>SR: Register schema (Avro/Protobuf/JSON)\n    SR-->>P: schema_id\n    P->>K: Publish [schema_id + serialized payload]\n    C->>K: Poll message\n    C->>SR: Fetch schema by schema_id\n    SR-->>C: Schema definition\n    C->>C: Deserialize payload\n```\n\n### Schema Evolution Rules\n\n| Change | Backward Compatible | Forward Compatible | Full Compatible |\n|---|---|---|---|\n| Add optional field with default | ✅ | ✅ | ✅ |\n| Remove optional field | ✅ | ❌ | ❌ |\n| Add required field (no default) | ❌ | ✅ | ❌ |\n| Rename field | ❌ | ❌ | ❌ |\n| Change field type | ❌ | ❌ | ❌ |\n\n**Avro example:**\n```json\n{\n  \"type\": \"record\",\n  \"name\": \"OrderEvent\",\n  \"namespace\": \"com.example.events\",\n  \"fields\": [\n    {\"name\": \"orderId\", \"type\": \"string\"},\n    {\"name\": \"amount\",  \"type\": \"double\"},\n    {\"name\": \"currency\",\"type\": \"string\", \"default\": \"USD\"}\n  ]\n}\n```"
        },
        {
          "title": "Event-Driven Patterns",
          "body": "Event-driven patterns exist to solve specific, recurring problems in distributed systems. The **Outbox Pattern** solves dual-write atomicity (DB + Kafka). **Saga** solves distributed transactions without 2PC. **Claim Check** solves Kafka's message size limit for large payloads. **DLQ** handles poison messages that keep crashing consumers. **Event Sourcing** stores history instead of current state. **CQRS** separates writes from reads. Knowing *which pattern* solves *which problem* — and their trade-offs — is the mark of a senior engineer.\n\n### Outbox Pattern (Dual-Write Problem)\n\n**Problem:** Writing to DB and publishing to Kafka are two separate operations — either can fail independently, leaving state inconsistent.\n\n```mermaid\nflowchart LR\n    App[Application] -->|\"same DB transaction\\n(write + outbox)\"| DB[(DB + outbox table)]\n    Relay[\"Outbox Relay\\n(Debezium / polling)\"] -->|read outbox rows| DB\n    Relay -->|publish| Kafka[(Kafka)]\n    Relay -->|mark as published| DB\n```\n\n```java\n@Transactional\npublic void createOrder(Order order) {\n    orderRepo.save(order);  // business write\n    // Write event in the SAME transaction\n    outboxRepo.save(OutboxEvent.builder()\n        .eventId(UUID.randomUUID().toString())\n        .aggregateType(\"Order\")\n        .eventType(\"OrderCreated\")\n        .payload(toJson(order))\n        .createdAt(Instant.now())\n        .build());\n    // No Kafka publish here — relay handles it asynchronously\n}\n```\n\n**Relay options:**\n- **Debezium** (CDC) — reads Postgres WAL, zero-polling overhead, sub-second latency\n- **Polling relay** — simple but adds latency and DB load\n\n### Saga Pattern\n\nSee also: `microservices-patterns.md` for full Mermaid diagrams.\n\n**Choreography — via events:**\n```\nOrderService: OrderCreated →\n  PaymentService: PaymentProcessed →\n    InventoryService: StockReserved →\n      ShippingService: ShipmentScheduled\n```\nFailure triggers compensating events in reverse.\n\n**Orchestration — via saga orchestrator:**\n```\nSagaOrchestrator:\n  1. Command: ProcessPayment → PaymentService\n  2. On PaymentProcessed: Command: ReserveStock → InventoryService\n  3. On StockReservationFailed: Command: RefundPayment → PaymentService (compensation)\n```\n\n### Claim Check Pattern\n\nFor large payloads (>1MB Kafka default):\n\n```mermaid\nflowchart LR\n    Producer -->|\"store file\"| S3[(S3 / Blob)]\n    S3 -->|\"reference URL\"| Producer\n    Producer -->|\"{eventType, ref: 's3://...'}\"| Kafka\n    Consumer -->|\"fetch file using ref\"| S3\n```\n\n```json\n{\n  \"eventType\": \"DocumentUploaded\",\n  \"documentRef\": \"s3://bucket/2024/contracts/abc123.pdf\",\n  \"metadata\": { \"size\": 2048000, \"contentType\": \"application/pdf\" }\n}\n```\n\n### Dead Letter Queue (DLQ)\n\nMessages that fail after N retries go to a DLQ for manual inspection/replay.\n\n```yaml\n# Spring Kafka DLQ config\nspring:\n  kafka:\n    consumer:\n      properties:\n        spring.kafka.listener.ack-mode: manual\n    listener:\n      # After 3 failed attempts, send to .DLT topic\n      # Topic: orders → orders.DLT\n```\n\n```java\n@Bean\npublic DefaultErrorHandler errorHandler(KafkaOperations<String, ?> template) {\n    var recoverer = new DeadLetterPublishingRecoverer(template,\n        (record, ex) -> new TopicPartition(record.topic() + \".DLT\", -1));\n    var backoff = new FixedBackOff(1000L, 3L); // 3 retries, 1s interval\n    return new DefaultErrorHandler(recoverer, backoff);\n}\n```\n\n### Event Sourcing\n\nInstead of storing current state, store the sequence of events that led to it.\n\n```java\n// Event store\npublic class OrderAggregate {\n    private String orderId;\n    private OrderStatus status;\n    private List<OrderEvent> events = new ArrayList<>();\n\n    public void apply(OrderCreated event) {\n        this.orderId = event.orderId();\n        this.status = OrderStatus.PENDING;\n        events.add(event);\n    }\n\n    public void apply(PaymentProcessed event) {\n        this.status = OrderStatus.PAID;\n        events.add(event);\n    }\n\n    // Rebuild state by replaying events\n    public static OrderAggregate reconstitute(List<OrderEvent> history) {\n        var aggregate = new OrderAggregate();\n        history.forEach(aggregate::apply);\n        return aggregate;\n    }\n}\n```\n\n**Benefits:** Full audit log, temporal queries (\"what was state at T?\"), event replay, debug production issues.  \n**Drawbacks:** Complexity, eventual consistency, snapshot needed for long-lived aggregates.\n\n### Content-Based Router\n\nRoute events to different handlers based on content:\n\n```java\n@KafkaListener(topics = \"orders\")\npublic void route(OrderEvent event) {\n    switch (event.getType()) {\n        case INTERNATIONAL -> internationalHandler.handle(event);\n        case DOMESTIC      -> domesticHandler.handle(event);\n        case URGENT        -> urgentHandler.handle(event);\n    }\n}\n```\n\n### CQRS + Event-Driven Read Models\n\n```mermaid\nflowchart LR\n    Command[Write Command] --> WriteService[Write Service]\n    WriteService -->|persist| WriteDB[(Write DB\\nPostgres)]\n    WriteService -->|publish event| Kafka[(Kafka)]\n    Kafka --> Projector[Read Projector]\n    Projector -->|update| ReadDB[(Read DB\\nElasticsearch / Redis)]\n    Query[Read Query] --> ReadService[Read Service]\n    ReadService --> ReadDB\n```\n\nWrite side optimized for consistency; read side optimized for query performance. Eventual consistency between write and read."
        },
        {
          "title": "EDA in Microservices",
          "body": "Event-driven architecture changes the coupling model between microservices. With synchronous REST calls, services are **temporally coupled** — both must be available at the same time, and slowness in one propagates to the other. With async events, the producer publishes and moves on — the consumer processes at its own pace, even if it's down momentarily (it catches up when it recovers). This autonomy is powerful, but requires careful design: correlation IDs for tracing, consumer lag monitoring, and backpressure strategies when consumers fall behind.\n\n### Inter-Service Communication Comparison\n\n| Aspect | REST / gRPC (Sync) | Kafka (Async) |\n|---|---|---|\n| Coupling | Temporal (both must be up) | Decoupled (producer/consumer independent) |\n| Latency | Low (direct call) | Higher (async) |\n| Backpressure | Caller waits | Consumer controls pace |\n| Failure handling | Circuit breaker needed | Messages buffered in Kafka |\n| Tracing | Easier (request/response) | Need correlation IDs in headers |\n| Use case | Read queries, user-facing sync ops | State changes, notifications, analytics |\n\n### Correlation ID Propagation\n\n```java\n// Producer: inject correlation ID into Kafka headers\n@KafkaListener(topics = \"orders\")\npublic void handle(ConsumerRecord<String, OrderEvent> record) {\n    String correlationId = new String(\n        record.headers().lastHeader(\"X-Correlation-ID\").value()\n    );\n    MDC.put(\"correlationId\", correlationId);\n    // propagate to next downstream event\n    ProducerRecord<String, PaymentCommand> next = new ProducerRecord<>(...);\n    next.headers().add(\"X-Correlation-ID\", correlationId.getBytes());\n    producer.send(next);\n}\n```\n\n### Back-Pressure & Consumer Scaling\n\n```\nSymptom: consumer lag growing → consumers can't keep up\nSolutions:\n  1. Increase partition count (allows more consumers in group)\n  2. Scale out consumer instances (up to partition count)\n  3. Optimize consumer logic (batch processing, async DB writes)\n  4. Increase max.poll.records (process more per poll, if processing is fast)\n  5. Use parallel processing within consumer (careful with ordering!)\n```\n\n```java\n// Batch consumer for higher throughput\n@KafkaListener(topics = \"events\", groupId = \"processor\",\n               batch = \"true\", concurrency = \"6\")\npublic void processBatch(List<ConsumerRecord<String, Event>> records,\n                          Acknowledgment ack) {\n    List<Event> events = records.stream()\n        .map(ConsumerRecord::value)\n        .collect(toList());\n    eventService.processBatch(events);  // batch DB insert\n    ack.acknowledge();\n}\n```"
        },
        {
          "title": "EDA Design Principles",
          "body": "These principles encode lessons learned from building real event-driven systems at scale. They're not rules to follow blindly, but heuristics that prevent the most common failure modes: events that break consumers on schema change, consumers that process the same event twice with different outcomes, and workflows where a mid-chain failure leaves state inconsistent. Mastering these shows that you understand not just the tools (Kafka, Schema Registry) but the *engineering discipline* required to make event-driven architecture reliable.\n\n**1. Events are facts — immutable and in past tense.**  \nName: `OrderShipped`, not `ShipOrder`. Never mutate published events.\n\n**2. Events should be self-contained (thin vs fat events).**\n- **Thin event:** just the ID → consumer must query back → creates coupling  \n- **Fat event:** includes all relevant data → consumer can act independently  \n- Balance: include enough data, but don't expose internal implementation details\n\n**3. Design for schema evolution from day one.**  \n- Add optional fields (with defaults) — backward compatible  \n- Never remove or rename fields in a published schema  \n- Use Avro/Protobuf + Schema Registry for enforcement  \n- Version your events: `v1/OrderCreated`, `v2/OrderCreated`\n\n**4. Public vs private events.**  \n- **Internal events:** implementation details (can change freely)  \n- **Public events:** contract with other teams/services (require coordination to change)  \n- Document public events with AsyncAPI or EventCatalog\n\n**5. Idempotent consumers are mandatory with at-least-once delivery.**  \nUse: unique constraint on `event_id`, Redis SET NX, or database upsert.\n\n**6. Plan for failure paths.**  \n- DLQ for poison messages  \n- Retry with exponential backoff + jitter  \n- Saga compensation for distributed transactions  \n- Monitor consumer lag as a key metric\n\n**7. Avoid event chains (event storms).**  \nWhen A → B → C → D... a failure mid-chain is hard to debug. Consider orchestration for complex workflows.\n\n**8. Trace across service boundaries.**  \nAlways propagate `correlationId` (or W3C `traceparent`) in Kafka headers and HTTP headers."
        }
      ],
      "references": [
        {
          "label": "Kafka documentation",
          "url": "https://kafka.apache.org/documentation/"
        },
        {
          "label": "Kafka design",
          "url": "https://kafka.apache.org/documentation/#design"
        },
        {
          "label": "Kafka semantics",
          "url": "https://kafka.apache.org/documentation/#semantics"
        },
        {
          "label": "Kafka producer idempotence",
          "url": "https://kafka.apache.org/documentation/#producerconfigs_enable.idempotence"
        },
        {
          "label": "Outbox pattern",
          "url": "https://microservices.io/patterns/data/transactional-outbox.html"
        },
        {
          "label": "AWS DLQ guidance",
          "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html"
        },
        {
          "label": "Confluent Schema Registry",
          "url": "https://docs.confluent.io/platform/current/schema-registry/index.html"
        },
        {
          "label": "Event sourcing pattern",
          "url": "https://microservices.io/patterns/data/event-sourcing.html"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Messaging & Events visual model",
          "diagram": "../diagrams/event-driven-pipeline.html",
          "nodes": [
            {
              "id": "service",
              "label": "Producer Service",
              "sublabel": "state change",
              "explanation": "A service records business state and emits integration events.",
              "type": "external"
            },
            {
              "id": "outbox",
              "label": "Transactional Outbox",
              "sublabel": "atomic write",
              "explanation": "The outbox writes state and intent to publish in one local transaction.",
              "type": "database"
            },
            {
              "id": "broker",
              "label": "Kafka Broker",
              "sublabel": "partitioned log",
              "explanation": "Kafka stores ordered events within partitions and scales consumers by partition.",
              "type": "messagebus"
            },
            {
              "id": "consumer",
              "label": "Consumer Group",
              "sublabel": "parallel processing",
              "explanation": "Consumer groups process partitions in parallel and commit offsets.",
              "type": "backend"
            },
            {
              "id": "schema",
              "label": "Schema Registry",
              "sublabel": "compatibility",
              "explanation": "Schema registry enforces event compatibility and evolution rules.",
              "type": "security"
            },
            {
              "id": "dlq",
              "label": "Dead Letter Topic",
              "sublabel": "poison messages",
              "explanation": "Unprocessable events move to a DLQ after bounded retries.",
              "type": "database"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "service",
          "label": "Producer Service",
          "sublabel": "state change",
          "explanation": "A service records business state and emits integration events.",
          "type": "external"
        },
        {
          "id": "outbox",
          "label": "Transactional Outbox",
          "sublabel": "atomic write",
          "explanation": "The outbox writes state and intent to publish in one local transaction.",
          "type": "database"
        },
        {
          "id": "broker",
          "label": "Kafka Broker",
          "sublabel": "partitioned log",
          "explanation": "Kafka stores ordered events within partitions and scales consumers by partition.",
          "type": "messagebus"
        },
        {
          "id": "consumer",
          "label": "Consumer Group",
          "sublabel": "parallel processing",
          "explanation": "Consumer groups process partitions in parallel and commit offsets.",
          "type": "backend"
        },
        {
          "id": "schema",
          "label": "Schema Registry",
          "sublabel": "compatibility",
          "explanation": "Schema registry enforces event compatibility and evolution rules.",
          "type": "security"
        },
        {
          "id": "dlq",
          "label": "Dead Letter Topic",
          "sublabel": "poison messages",
          "explanation": "Unprocessable events move to a DLQ after bounded retries.",
          "type": "database"
        }
      ]
    },
    {
      "id": "design-patterns-solid",
      "title": "Design Patterns & SOLID",
      "category": "core",
      "summary": "SOLID principles and creational, structural, and behavioral patterns.",
      "sourcePath": "../design-patterns-solid.md",
      "diagram": "../diagrams/design-patterns-solid-map.html",
      "questions": [
        {
          "category": "General",
          "question": "What is the Single Responsibility Principle?",
          "answer": "A class should have one reason to change, meaning one cohesive responsibility or actor. It reduces coupling and makes change impact easier to reason about.",
          "references": [
            {
              "label": "SOLID overview",
              "url": "https://en.wikipedia.org/wiki/SOLID"
            }
          ],
          "focus": "strategy"
        },
        {
          "category": "General",
          "question": "Open/Closed Principle in practice?",
          "answer": "Behavior should be extended through new implementations or composition rather than repeated modification of stable code. Strategy and polymorphism are common mechanisms.",
          "references": [
            {
              "label": "Open/Closed Principle",
              "url": "https://en.wikipedia.org/wiki/Open%E2%80%93closed_principle"
            }
          ],
          "focus": "strategy"
        },
        {
          "category": "General",
          "question": "What does Liskov Substitution require?",
          "answer": "Subtypes must preserve the behavioral expectations of the base type: preconditions cannot be strengthened, postconditions cannot be weakened, and invariants must hold.",
          "references": [
            {
              "label": "Liskov substitution paper",
              "url": "https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf"
            }
          ],
          "focus": "strategy"
        },
        {
          "category": "General",
          "question": "Interface Segregation vs Single Responsibility?",
          "answer": "ISP focuses on narrow client-specific contracts so callers do not depend on unused methods; SRP focuses on cohesion and reasons to change. They reinforce each other but are not the same principle.",
          "references": [
            {
              "label": "SOLID overview",
              "url": "https://en.wikipedia.org/wiki/SOLID"
            }
          ],
          "focus": "client"
        },
        {
          "category": "General",
          "question": "Why prefer dependency inversion?",
          "answer": "High-level policy should depend on abstractions rather than low-level details, enabling substitution, testing, and independent evolution. Dependency injection is one implementation mechanism.",
          "references": [
            {
              "label": "Dependency inversion principle",
              "url": "https://en.wikipedia.org/wiki/Dependency_inversion_principle"
            }
          ],
          "focus": "abstraction"
        },
        {
          "category": "General",
          "question": "Factory Method vs Abstract Factory?",
          "answer": "Factory Method creates one object through a polymorphic creation hook; Abstract Factory creates families of related objects with consistent constraints.",
          "references": [
            {
              "label": "GoF patterns",
              "url": "https://refactoring.guru/design-patterns"
            }
          ],
          "focus": "strategy"
        },
        {
          "category": "General",
          "question": "Decorator vs Proxy vs Adapter?",
          "answer": "Adapter changes an interface, decorator adds behavior while preserving the interface, and proxy controls access to another object. Their shapes are similar but intent differs.",
          "references": [
            {
              "label": "Structural patterns",
              "url": "https://refactoring.guru/design-patterns/structural-patterns"
            }
          ],
          "focus": "adapter"
        },
        {
          "category": "General",
          "question": "When use Strategy vs State?",
          "answer": "Strategy selects interchangeable algorithms externally; State changes object behavior as internal state transitions. Both use composition, but ownership and trigger of variation differ.",
          "references": [
            {
              "label": "Behavioral patterns",
              "url": "https://refactoring.guru/design-patterns/behavioral-patterns"
            }
          ],
          "focus": "strategy"
        }
      ],
      "sections": [
        {
          "title": "SOLID Principles",
          "body": "SOLID is Robert Martin's set of five object-oriented design principles that guide code toward being maintainable, extensible, and testable. They're not independent rules — they reinforce each other. SRP gives each class a single, clear reason to change. OCP ensures that adding features doesn't require modifying existing, tested code. LSP ensures that subtype polymorphism is safe and predictable. ISP keeps interfaces lean so clients don't depend on methods they don't use. DIP inverts the dependency direction so high-level business logic doesn't depend on low-level infrastructure details. Violating any one of them typically makes code brittle, hard to test, and resistant to change.\n\n| Principle | Rule | Violation Sign | Fix |\n|---|---|---|---|\n| **S**RP | One class, one reason to change | Class handles persistence, validation, notification | Split into focused classes |\n| **O**CP | Extend via new code, not modifying existing | Adding feature requires editing switch/if chain | Strategy, Polymorphism |\n| **L**SP | Subtypes substitutable for base type | Override throws `UnsupportedOperationException` | Redesign hierarchy |\n| **I**SP | Small, focused interfaces | Interface forces implementing unused methods | Split into smaller interfaces |\n| **D**IP | Depend on abstractions, not concretions | `new MySQLRepo()` inside service class | Constructor injection |\n\n### SRP — Single Responsibility\n\n```java\n// BAD: UserService does everything\nclass UserService {\n    public User createUser(UserDto dto) {\n        validate(dto);          // validation logic\n        User user = map(dto);\n        repo.save(user);        // persistence\n        emailService.send(...); // notification\n        log.info(\"...\");        // logging\n        return user;\n    }\n}\n\n// GOOD: separate responsibilities\nclass UserRegistrationUseCase {       // orchestrates only\n    private final UserValidator validator;\n    private final UserRepository repo;\n    private final NotificationService notifications;\n\n    public User register(UserDto dto) {\n        validator.validate(dto);\n        User user = User.fromDto(dto);\n        repo.save(user);\n        notifications.sendWelcome(user);\n        return user;\n    }\n}\n```\n\n### OCP — Open/Closed\n\n```java\n// BAD: add new discount type → modify existing class\nclass DiscountCalculator {\n    double calculate(Order order, String type) {\n        if (type.equals(\"SEASONAL\")) return order.total() * 0.1;\n        if (type.equals(\"LOYALTY\"))  return order.total() * 0.15;\n        // Must edit here for every new type\n        return 0;\n    }\n}\n\n// GOOD: open for extension (new class), closed for modification\ninterface DiscountStrategy { double calculate(Order order); }\n\nclass SeasonalDiscount implements DiscountStrategy {\n    public double calculate(Order o) { return o.total() * 0.1; }\n}\nclass LoyaltyDiscount implements DiscountStrategy {\n    public double calculate(Order o) { return o.total() * 0.15; }\n}\n// Add new type: just add new class, no existing code changes\n```\n\n### LSP — Liskov Substitution\n\n```java\n// BAD: Square extends Rectangle violates LSP\nclass Rectangle {\n    protected int width, height;\n    void setWidth(int w) { this.width = w; }\n    void setHeight(int h) { this.height = h; }\n    int area() { return width * height; }\n}\nclass Square extends Rectangle {\n    @Override void setWidth(int w)  { this.width = w; this.height = w; } // breaks expectations\n    @Override void setHeight(int h) { this.width = h; this.height = h; }\n}\n// Code that works with Rectangle breaks with Square:\n// rect.setWidth(5); rect.setHeight(3); assert rect.area() == 15; // FAILS for Square\n\n// GOOD: common interface without the conflicting contract\ninterface Shape { int area(); }\nclass Rectangle implements Shape { ... }\nclass Square implements Shape { ... }\n```\n\n### ISP — Interface Segregation\n\n```java\n// BAD: fat interface forces implementation of unused methods\ninterface Worker {\n    void work();\n    void eat();   // robots don't eat!\n    void sleep(); // robots don't sleep!\n}\n\n// GOOD: segregated interfaces\ninterface Workable  { void work(); }\ninterface Feedable  { void eat(); }\ninterface Restable  { void sleep(); }\n\nclass HumanWorker implements Workable, Feedable, Restable { ... }\nclass RobotWorker  implements Workable { ... }  // only what it needs\n```\n\n### DIP — Dependency Inversion\n\n```java\n// BAD: high-level depends on low-level detail\nclass OrderService {\n    private MySQLOrderRepository repo = new MySQLOrderRepository(); // concrete\n}\n\n// GOOD: both depend on abstraction\ninterface OrderRepository { Order findById(Long id); Order save(Order o); }\n\nclass OrderService {\n    private final OrderRepository repo; // abstraction\n\n    // Spring injects the concrete implementation\n    OrderService(OrderRepository repo) { this.repo = repo; }\n}\n\n// Can swap implementations without changing OrderService:\n@Repository class JpaOrderRepository implements OrderRepository { ... }\n@Repository class InMemoryOrderRepository implements OrderRepository { ... } // for tests\n```"
        },
        {
          "title": "Creational Patterns",
          "body": "Creational patterns abstract the instantiation process — they decouple the code that *uses* an object from the code that *creates* it. This matters because object creation often involves decisions (which implementation? which configuration?) that shouldn't pollute business logic. **Singleton** ensures a single shared instance (a natural fit for Spring beans). **Builder** tames complex constructors with many optional parameters. **Factory Method** and **Abstract Factory** let you create objects without knowing their concrete type. **Prototype** efficiently creates copies of expensive-to-initialize objects. In modern Java/Spring code, you'll use Builder most frequently (via Lombok `@Builder`) and Factory Method implicitly through `@Configuration` beans.\n\n### Singleton\n\nEnsure exactly one instance exists. In Spring, all `@Bean` are singleton by default — **prefer that over manual Singleton**.\n\n```java\n// Thread-safe: double-checked locking (if you must do it manually)\npublic class ConfigManager {\n    private static volatile ConfigManager instance;\n    private ConfigManager() {}\n\n    public static ConfigManager getInstance() {\n        if (instance == null) {\n            synchronized (ConfigManager.class) {\n                if (instance == null) instance = new ConfigManager();\n            }\n        }\n        return instance;\n    }\n}\n\n// Better: enum Singleton (thread-safe, serialization-safe)\npublic enum AppConfig {\n    INSTANCE;\n    private final Properties props = new Properties();\n    public String get(String key) { return props.getProperty(key); }\n}\n```\n\n### Builder\n\nConstruct complex objects step-by-step; avoids telescoping constructors.\n\n```java\n// Lombok: @Builder generates this\n@Builder\npublic class Order {\n    private Long customerId;\n    private List<OrderItem> items;\n    private OrderStatus status;\n    private LocalDate deliveryDate;\n    @Builder.Default private Currency currency = Currency.USD;\n}\n\nOrder order = Order.builder()\n    .customerId(42L)\n    .items(items)\n    .status(OrderStatus.PENDING)\n    .build();\n```\n\n**When to use:** Object has 4+ parameters, many optional. Immutable objects.\n\n### Factory Method\n\nDefine an interface for creating an object; subclasses decide which class to instantiate.\n\n```java\ninterface NotificationSender { void send(String to, String message); }\nclass EmailSender implements NotificationSender { ... }\nclass SmsSender implements NotificationSender { ... }\nclass PushSender implements NotificationSender { ... }\n\n// Factory Method\nclass NotificationFactory {\n    public static NotificationSender create(NotificationType type) {\n        return switch (type) {\n            case EMAIL -> new EmailSender();\n            case SMS   -> new SmsSender();\n            case PUSH  -> new PushSender();\n        };\n    }\n}\n```\n\n**Spring variation:** `@Bean` methods in `@Configuration` are factory methods.\n\n### Abstract Factory\n\nCreates families of related objects without specifying concrete classes.\n\n```java\ninterface UIFactory {\n    Button createButton();\n    Dialog createDialog();\n}\n\nclass WindowsUIFactory implements UIFactory {\n    public Button createButton() { return new WindowsButton(); }\n    public Dialog createDialog() { return new WindowsDialog(); }\n}\nclass MacUIFactory implements UIFactory {\n    public Button createButton() { return new MacButton(); }\n    public Dialog createDialog() { return new MacDialog(); }\n}\n// Client code uses UIFactory interface — no knowledge of Windows/Mac\n```\n\n### Prototype\n\nClone existing objects instead of constructing from scratch.\n\n```java\n@Entity\npublic class DocumentTemplate implements Cloneable {\n    private String content;\n    private List<Section> sections;\n\n    @Override\n    public DocumentTemplate clone() {\n        try {\n            DocumentTemplate copy = (DocumentTemplate) super.clone();\n            copy.sections = new ArrayList<>(this.sections); // deep copy list\n            return copy;\n        } catch (CloneNotSupportedException e) {\n            throw new AssertionError();\n        }\n    }\n}\n// Clone template to create a new document without reading from DB again\n```"
        },
        {
          "title": "Structural Patterns",
          "body": "Structural patterns deal with how classes and objects are composed to form larger structures. **Adapter** bridges incompatible interfaces — wrapping a class to make it look like something else (e.g., wrapping a third-party payment API to match your internal interface). **Decorator** adds behavior by wrapping an object in another that conforms to the same interface — composable and avoids subclass explosion (Spring's `@Transactional`, `@Cacheable` are implemented as decorators via AOP). **Proxy** controls access to an object — transparent to the caller. **Facade** simplifies a complex subsystem behind a single, clean interface. **Composite** lets you treat individual items and collections uniformly (tree structures like file systems or DOM).\n\n### Adapter\n\nConvert interface of a class into another interface the client expects.\n\n```java\n// External payment gateway returns LegacyPaymentResult\n// Our system expects PaymentResult\ninterface PaymentResult { boolean isSuccess(); String transactionId(); }\n\nclass PaymentAdapter implements PaymentResult {\n    private final LegacyPaymentResult legacy;\n    PaymentAdapter(LegacyPaymentResult legacy) { this.legacy = legacy; }\n\n    @Override public boolean isSuccess() { return legacy.getCode() == 200; }\n    @Override public String transactionId() { return legacy.getTxRef(); }\n}\n```\n\n### Decorator\n\nAdd behavior to objects dynamically; composable alternative to subclassing.\n\n```java\ninterface DataProcessor { String process(String data); }\n\nclass CsvProcessor implements DataProcessor {\n    public String process(String data) { return parseCsv(data); }\n}\n// Decorator: add encryption on top\nclass EncryptedProcessor implements DataProcessor {\n    private final DataProcessor delegate;\n    EncryptedProcessor(DataProcessor d) { this.delegate = d; }\n    public String process(String data) { return encrypt(delegate.process(data)); }\n}\n// Decorator: add compression on top of that\nclass CompressedProcessor implements DataProcessor {\n    private final DataProcessor delegate;\n    CompressedProcessor(DataProcessor d) { this.delegate = d; }\n    public String process(String data) { return compress(delegate.process(data)); }\n}\n\n// Compose decorators\nDataProcessor pipeline = new CompressedProcessor(\n    new EncryptedProcessor(\n        new CsvProcessor()\n    )\n);\n```\n\n**In Spring:** `@Transactional`, `@Cacheable`, `@Async` — all implemented as decorators via AOP proxies.\n\n### Proxy\n\nControl access to an object (lazy init, access control, logging, remote).\n\n```java\ninterface OrderRepository { Order findById(Long id); }\n\nclass CachingOrderRepositoryProxy implements OrderRepository {\n    private final OrderRepository delegate;\n    private final Map<Long, Order> cache = new ConcurrentHashMap<>();\n\n    CachingOrderRepositoryProxy(OrderRepository delegate) {\n        this.delegate = delegate;\n    }\n\n    public Order findById(Long id) {\n        return cache.computeIfAbsent(id, delegate::findById);\n    }\n}\n```\n\n**Spring AOP** creates CGLIB/JDK dynamic proxies transparently for `@Transactional`, `@Cacheable`.\n\n### Facade\n\nSimplified interface over a complex subsystem.\n\n```java\n// Subsystem: complex interactions with inventory, payment, shipping\nclass OrderFacade {\n    private final InventoryService inventory;\n    private final PaymentService payment;\n    private final ShippingService shipping;\n    private final NotificationService notification;\n\n    public OrderConfirmation placeOrder(OrderRequest request) {\n        inventory.reserve(request.items());\n        PaymentResult result = payment.charge(request.paymentInfo());\n        ShipmentId shipmentId = shipping.schedule(request);\n        notification.sendConfirmation(request.customerId(), shipmentId);\n        return new OrderConfirmation(result.transactionId(), shipmentId);\n    }\n    // Client calls one method instead of 4 complex interactions\n}\n```\n\n### Composite\n\nTreat individual objects and compositions uniformly (tree structures).\n\n```java\ninterface PricingComponent { BigDecimal price(); }\n\nclass Product implements PricingComponent {\n    private BigDecimal price;\n    public BigDecimal price() { return price; }\n}\n\nclass Bundle implements PricingComponent {\n    private List<PricingComponent> components = new ArrayList<>();\n    public void add(PricingComponent c) { components.add(c); }\n    public BigDecimal price() {\n        return components.stream()\n            .map(PricingComponent::price)\n            .reduce(BigDecimal.ZERO, BigDecimal::add);\n    }\n}\n// Bundle can contain Products or other Bundles — uniform interface\n```"
        },
        {
          "title": "Behavioral Patterns",
          "body": "Behavioral patterns focus on communication and responsibility distribution between objects. **Strategy** externalizes an algorithm so it can be swapped at runtime without changing the context class — the primary mechanism behind OCP. **Observer** establishes a publish-subscribe relationship where state changes in one object automatically notify dependents — the backbone of Spring's `ApplicationEvent` and all event-driven designs. **Command** encapsulates a request as an object, enabling queuing, logging, and undo. **Chain of Responsibility** passes a request along a chain of handlers until one handles it (Spring Security filter chain is the textbook example). **Template Method** defines the skeleton of an algorithm in a base class, with specific steps deferred to subclasses.\n\n### Strategy\n\nDefine a family of algorithms; make them interchangeable at runtime.\n\n```java\n@FunctionalInterface\ninterface PricingStrategy { BigDecimal calculate(Order order); }\n\n// Different implementations\nPricingStrategy regular  = order -> order.subtotal();\nPricingStrategy vip      = order -> order.subtotal().multiply(BigDecimal.valueOf(0.85));\nPricingStrategy employee = order -> order.subtotal().multiply(BigDecimal.valueOf(0.60));\n\nclass PricingService {\n    BigDecimal price(Order order, PricingStrategy strategy) {\n        return strategy.calculate(order);\n    }\n}\n\n// Switch strategy based on user type\nPricingStrategy strategy = switch (user.getType()) {\n    case VIP      -> vip;\n    case EMPLOYEE -> employee;\n    default       -> regular;\n};\n```\n\n### Observer (Event-Driven variant)\n\nOne-to-many dependency: when one object changes state, all dependents notified.\n\n```java\n// Spring ApplicationEvent (built-in observer)\npublic class OrderCreatedEvent extends ApplicationEvent {\n    private final Order order;\n    public OrderCreatedEvent(Object source, Order order) {\n        super(source);\n        this.order = order;\n    }\n    public Order getOrder() { return order; }\n}\n\n// Publisher\n@Service class OrderService {\n    @Autowired ApplicationEventPublisher publisher;\n\n    public Order createOrder(OrderRequest req) {\n        Order order = orderRepo.save(Order.from(req));\n        publisher.publishEvent(new OrderCreatedEvent(this, order));\n        return order;\n    }\n}\n\n// Multiple listeners — decoupled\n@Component class InventoryListener {\n    @EventListener\n    public void onOrderCreated(OrderCreatedEvent e) {\n        inventory.reserve(e.getOrder().getItems());\n    }\n}\n@Component class NotificationListener {\n    @EventListener\n    @Async  // non-blocking\n    public void onOrderCreated(OrderCreatedEvent e) {\n        emailService.sendConfirmation(e.getOrder());\n    }\n}\n```\n\n### Command\n\nEncapsulate a request as an object — enables undo, queuing, logging, retry.\n\n```java\ninterface Command<T> { T execute(); }\n\nrecord TransferCommand(\n    AccountId from, AccountId to, Money amount,\n    AccountRepository repo\n) implements Command<TransferResult> {\n    public TransferResult execute() {\n        Account source = repo.findById(from);\n        Account target = repo.findById(to);\n        source.debit(amount);\n        target.credit(amount);\n        repo.save(source);\n        repo.save(target);\n        return TransferResult.success(from, to, amount);\n    }\n}\n\n// Command Bus\nclass CommandBus {\n    private final Map<Class<?>, CommandHandler<?>> handlers;\n    @SuppressWarnings(\"unchecked\")\n    public <R> R dispatch(Command<R> command) {\n        return ((CommandHandler<Command<R>>) handlers.get(command.getClass()))\n            .handle(command);\n    }\n}\n```\n\n### Template Method\n\nDefine skeleton of algorithm in base class; subclasses fill in specific steps.\n\n```java\nabstract class DataImporter {\n    // Template method\n    public final void importData(String source) {\n        byte[] raw = readData(source);       // step 1\n        Object[] parsed = parseData(raw);    // step 2 — abstract\n        validate(parsed);                    // step 3 — has default\n        persist(parsed);                     // step 4 — abstract\n    }\n\n    protected abstract Object[] parseData(byte[] raw);\n    protected abstract void persist(Object[] data);\n\n    protected void validate(Object[] data) {\n        // default: no validation; subclass can override\n    }\n\n    private byte[] readData(String source) { /* file reading */ return new byte[0]; }\n}\n\nclass CsvImporter extends DataImporter {\n    protected Object[] parseData(byte[] raw) { /* CSV parsing */ return new Object[0]; }\n    protected void persist(Object[] data) { /* batch insert */ }\n}\n\nclass JsonImporter extends DataImporter {\n    protected Object[] parseData(byte[] raw) { /* JSON parsing */ return new Object[0]; }\n    protected void persist(Object[] data) { /* upsert */ }\n}\n```\n\n### Chain of Responsibility\n\nPass request through a chain of handlers; each decides to handle or pass on.\n\n```java\nabstract class RequestHandler {\n    protected RequestHandler next;\n    public RequestHandler setNext(RequestHandler next) {\n        this.next = next;\n        return next;\n    }\n    public abstract void handle(HttpRequest request);\n}\n\nclass AuthHandler extends RequestHandler {\n    public void handle(HttpRequest req) {\n        if (!req.hasValidToken()) { req.reject(401); return; }\n        if (next != null) next.handle(req);\n    }\n}\nclass RateLimitHandler extends RequestHandler {\n    public void handle(HttpRequest req) {\n        if (rateLimiter.isExceeded(req.getIp())) { req.reject(429); return; }\n        if (next != null) next.handle(req);\n    }\n}\nclass LoggingHandler extends RequestHandler {\n    public void handle(HttpRequest req) {\n        log.info(\"Request: {}\", req);\n        if (next != null) next.handle(req);\n    }\n}\n\n// Spring: javax.servlet.Filter chain implements this pattern\n```\n\n### State\n\nObject changes behavior when its internal state changes.\n\n```java\ninterface OrderState {\n    void pay(Order order);\n    void ship(Order order);\n    void cancel(Order order);\n}\n\nclass PendingState implements OrderState {\n    public void pay(Order o) { o.setState(new PaidState()); }\n    public void ship(Order o) { throw new IllegalStateException(\"Must pay first\"); }\n    public void cancel(Order o) { o.setState(new CancelledState()); }\n}\nclass PaidState implements OrderState {\n    public void pay(Order o) { throw new IllegalStateException(\"Already paid\"); }\n    public void ship(Order o) { o.setState(new ShippedState()); }\n    public void cancel(Order o) {\n        // refund logic\n        o.setState(new CancelledState());\n    }\n}\nclass ShippedState implements OrderState {\n    public void pay(Order o) { throw new IllegalStateException(\"...\"); }\n    public void ship(Order o) { throw new IllegalStateException(\"Already shipped\"); }\n    public void cancel(Order o) { throw new IllegalStateException(\"Cannot cancel shipped order\"); }\n}\n```"
        },
        {
          "title": "Enterprise Patterns",
          "body": "Enterprise patterns address the recurring design problems found in business applications: data persistence, complex queries, distributed state, and domain complexity. The **Repository** pattern insulates domain logic from persistence technology — your `OrderService` talks to an `OrderRepository` interface, not to SQL or Hibernate directly. The **Specification** pattern makes complex query criteria composable and reusable. **CQRS** separates read and write paths because they have different optimization needs. **Event Sourcing** stores the history of state changes (events) rather than the current state — enabling full audit logs and temporal queries. These patterns are especially valuable in DDD (Domain-Driven Design) contexts.\n\n### Repository\n\nAbstracts persistence; domain code talks to interface only.\n\n```java\npublic interface OrderRepository {\n    Optional<Order> findById(OrderId id);\n    List<Order> findByCustomerId(CustomerId customerId);\n    List<Order> findByStatus(OrderStatus status);\n    Order save(Order order);\n    void delete(OrderId id);\n}\n\n// Spring Data implementation (auto-generated)\npublic interface JpaOrderRepository extends JpaRepository<Order, Long>,\n                                             JpaSpecificationExecutor<Order> {}\n\n// Adapter wrapping Spring Data\n@Repository\nclass OrderRepositoryAdapter implements OrderRepository {\n    private final JpaOrderRepository jpa;\n    // map domain Order ↔ JPA entity, delegate to jpa\n}\n```\n\n### Unit of Work\n\nTracks object changes and flushes them in a single transaction. JPA `EntityManager` implements this — you don't need to implement it yourself.\n\n```java\n// JPA EntityManager IS a Unit of Work:\n@Transactional\npublic void processOrder(Long id) {\n    Order order = em.find(Order.class, id);\n    order.markPaid(); // change tracked automatically\n    // No explicit save() needed — flush happens on transaction commit\n}\n```\n\n### Specification\n\nEncapsulate query predicates as composable, reusable objects.\n\n```java\npublic class OrderSpecifications {\n    public static Specification<Order> byCustomer(Long customerId) {\n        return (root, query, cb) -> cb.equal(root.get(\"customerId\"), customerId);\n    }\n    public static Specification<Order> withStatus(OrderStatus status) {\n        return (root, query, cb) -> cb.equal(root.get(\"status\"), status);\n    }\n    public static Specification<Order> placedAfter(LocalDate date) {\n        return (root, query, cb) -> cb.greaterThan(root.get(\"createdAt\"), date);\n    }\n}\n\n// Compose with .and() .or() .not()\nSpecification<Order> spec = byCustomer(42L)\n    .and(withStatus(PENDING))\n    .and(placedAfter(LocalDate.now().minusDays(7)));\n\nList<Order> orders = orderRepo.findAll(spec);\n```\n\n### CQRS (Command Query Responsibility Segregation)\n\nSeparate read and write models for scalability and clarity.\n\n```java\n// Write side: commands\n@Service\nclass OrderCommandService {\n    public OrderId createOrder(CreateOrderCommand cmd) {\n        Order order = Order.create(cmd);\n        orderRepo.save(order);\n        eventPublisher.publish(new OrderCreatedEvent(order));\n        return order.getId();\n    }\n}\n\n// Read side: queries (optimized view model, different DB if needed)\n@Service\nclass OrderQueryService {\n    public OrderSummaryDto getOrderSummary(Long orderId) {\n        return orderViewRepo.findSummaryById(orderId); // denormalized, fast\n    }\n    public List<OrderListItem> listByCustomer(Long customerId, Pageable p) {\n        return orderViewRepo.findByCustomerId(customerId, p);\n    }\n}\n```\n\n### Event Sourcing\n\nStore state as sequence of events; derive current state by replaying.\n\n```java\n// Store events, not state\npublic class OrderAggregate {\n    private OrderId id;\n    private OrderStatus status;\n    private Money total;\n    private final List<DomainEvent> uncommittedEvents = new ArrayList<>();\n\n    // Reconstitute from event history\n    public static OrderAggregate reconstitute(List<DomainEvent> events) {\n        OrderAggregate order = new OrderAggregate();\n        events.forEach(order::apply);\n        return order;\n    }\n\n    public void placeOrder(List<OrderItem> items) {\n        OrderCreated event = new OrderCreated(OrderId.generate(), items, Instant.now());\n        apply(event);\n        uncommittedEvents.add(event);\n    }\n\n    private void apply(DomainEvent event) {\n        switch (event) {\n            case OrderCreated e -> { this.id = e.orderId(); this.status = PENDING; }\n            case PaymentProcessed e -> this.status = PAID;\n            case OrderShipped e -> this.status = SHIPPED;\n            default -> {}\n        }\n    }\n}\n```"
        },
        {
          "title": "Pattern Selection Guide",
          "body": "```mermaid\nflowchart TD\n    Q1{Creating objects?} -->|Yes| C1{Many optional params?}\n    C1 -->|Yes| Builder\n    C1 -->|No| C2{Need one instance?}\n    C2 -->|Yes| Singleton\n    C2 -->|No| C3{Family of related objects?}\n    C3 -->|Yes| AbstractFactory[Abstract Factory]\n    C3 -->|No| FactoryMethod[Factory Method]\n    Q1 -->|No| Q2{Adding behavior to objects?}\n    Q2 -->|Yes| B1{Wrap one object?}\n    B1 -->|Control access| Proxy\n    B1 -->|Add behavior| Decorator\n    B1 -->|Simplify interface| Facade\n    B1 -->|Convert interface| Adapter\n    Q2 -->|No| Q3{Algorithms vary at runtime?}\n    Q3 -->|Yes| Strategy\n    Q3 -->|No| Q4{State changes behavior?}\n    Q4 -->|Yes| State\n    Q4 -->|No| Q5{One-to-many notification?}\n    Q5 -->|Yes| Observer\n    Q5 -->|No| Q6{Chain of handlers?}\n    Q6 -->|Yes| ChainOfResponsibility[Chain of Responsibility]\n    Q6 -->|No| Command\n```\n\n### When to Use What — Quick Reference\n\n| Pattern | Best For | Spring Example |\n|---|---|---|\n| Singleton | Shared resource, stateless service | Every `@Service/@Repository` |\n| Builder | Complex object construction | Lombok `@Builder` |\n| Factory Method | Create objects without specifying exact class | `@Bean` methods |\n| Strategy | Swappable algorithms | Pluggable pricing, sorting |\n| Observer | Decouple event production from handling | `@EventListener` |\n| Decorator | Add cross-cutting behavior | `@Transactional`, `@Cacheable` |\n| Proxy | Control access, lazy loading | Spring AOP |\n| Chain of Responsibility | Sequential processing pipeline | Filter chains, interceptors |\n| Command | Undo, queuing, audit trail | CQRS commands |\n| Template Method | Skeleton algorithm, vary steps | `JdbcTemplate`, `RestTemplate` |\n| Facade | Simplify complex subsystem | Service class over multiple repos |\n| Repository | Decouple domain from persistence | Spring Data repositories |\n| Specification | Composable query predicates | JPA `Specification<T>` |"
        }
      ],
      "references": [
        {
          "label": "SOLID overview",
          "url": "https://en.wikipedia.org/wiki/SOLID"
        },
        {
          "label": "Open/Closed Principle",
          "url": "https://en.wikipedia.org/wiki/Open%E2%80%93closed_principle"
        },
        {
          "label": "Liskov substitution paper",
          "url": "https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf"
        },
        {
          "label": "Dependency inversion principle",
          "url": "https://en.wikipedia.org/wiki/Dependency_inversion_principle"
        },
        {
          "label": "GoF patterns",
          "url": "https://refactoring.guru/design-patterns"
        },
        {
          "label": "Structural patterns",
          "url": "https://refactoring.guru/design-patterns/structural-patterns"
        },
        {
          "label": "Behavioral patterns",
          "url": "https://refactoring.guru/design-patterns/behavioral-patterns"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Design Patterns & SOLID visual model",
          "diagram": "../diagrams/design-patterns-solid-map.html",
          "nodes": [
            {
              "id": "client",
              "label": "Client Code",
              "sublabel": "stable use case",
              "explanation": "Client code should depend on the smallest useful abstraction.",
              "type": "external"
            },
            {
              "id": "abstraction",
              "label": "Abstraction",
              "sublabel": "interface or port",
              "explanation": "Abstractions decouple high-level policy from implementation detail.",
              "type": "security"
            },
            {
              "id": "strategy",
              "label": "Strategy",
              "sublabel": "interchangeable algorithm",
              "explanation": "Strategy selects algorithms polymorphically without conditional modification.",
              "type": "backend"
            },
            {
              "id": "adapter",
              "label": "Adapter",
              "sublabel": "interface translation",
              "explanation": "Adapter translates one interface into another expected by the client.",
              "type": "backend"
            },
            {
              "id": "decorator",
              "label": "Decorator",
              "sublabel": "add behavior",
              "explanation": "Decorator wraps an implementation and adds behavior while preserving the interface.",
              "type": "backend"
            },
            {
              "id": "impl",
              "label": "Implementations",
              "sublabel": "details + infrastructure",
              "explanation": "Concrete implementations contain infrastructure and low-level details.",
              "type": "database"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "client",
          "label": "Client Code",
          "sublabel": "stable use case",
          "explanation": "Client code should depend on the smallest useful abstraction.",
          "type": "external"
        },
        {
          "id": "abstraction",
          "label": "Abstraction",
          "sublabel": "interface or port",
          "explanation": "Abstractions decouple high-level policy from implementation detail.",
          "type": "security"
        },
        {
          "id": "strategy",
          "label": "Strategy",
          "sublabel": "interchangeable algorithm",
          "explanation": "Strategy selects algorithms polymorphically without conditional modification.",
          "type": "backend"
        },
        {
          "id": "adapter",
          "label": "Adapter",
          "sublabel": "interface translation",
          "explanation": "Adapter translates one interface into another expected by the client.",
          "type": "backend"
        },
        {
          "id": "decorator",
          "label": "Decorator",
          "sublabel": "add behavior",
          "explanation": "Decorator wraps an implementation and adds behavior while preserving the interface.",
          "type": "backend"
        },
        {
          "id": "impl",
          "label": "Implementations",
          "sublabel": "details + infrastructure",
          "explanation": "Concrete implementations contain infrastructure and low-level details.",
          "type": "database"
        }
      ]
    },
    {
      "id": "solidity-blockchain",
      "title": "Solidity & Blockchain",
      "category": "core",
      "summary": "EVM transactions, gas, security, contract testing, and Java integration.",
      "sourcePath": "../solidity-blockchain.md",
      "diagram": "../diagrams/evm-transaction-lifecycle.html",
      "questions": [
        {
          "category": "General",
          "question": "What is the EVM transaction lifecycle?",
          "answer": "A client signs a transaction, broadcasts it, validators include it in a block, the EVM executes state transitions, and the receipt exposes status, gas used, and logs. Finality depends on later consensus confirmations.",
          "references": [
            {
              "label": "Ethereum transactions",
              "url": "https://ethereum.org/en/developers/docs/transactions/"
            }
          ],
          "focus": "validator"
        },
        {
          "category": "General",
          "question": "What happens when a transaction reverts?",
          "answer": "State changes from that transaction are rolled back, but gas consumed up to the revert is still paid. The transaction can still be included on-chain with failure status.",
          "references": [
            {
              "label": "Solidity errors",
              "url": "https://docs.soliditylang.org/en/latest/control-structures.html#error-handling"
            }
          ],
          "focus": "evm"
        },
        {
          "category": "General",
          "question": "require vs revert vs assert?",
          "answer": "require validates inputs/external conditions, revert explicitly aborts with optional error data, and assert is reserved for internal invariant violations. Modern Solidity commonly uses custom errors for gas-efficient reverts.",
          "references": [
            {
              "label": "Solidity error handling",
              "url": "https://docs.soliditylang.org/en/latest/control-structures.html#error-handling"
            }
          ],
          "focus": "evm"
        },
        {
          "category": "General",
          "question": "Why is nonce management important?",
          "answer": "The nonce orders transactions from an externally owned account and prevents replay. Parallel submission requires explicit nonce tracking or replacement strategy to avoid stuck or conflicting transactions.",
          "references": [
            {
              "label": "Ethereum accounts",
              "url": "https://ethereum.org/en/developers/docs/accounts/"
            }
          ],
          "focus": "signer"
        },
        {
          "category": "General",
          "question": "How estimate gas safely?",
          "answer": "Simulate or estimate execution, add a bounded buffer, monitor base fee and priority fee, and handle replacement transactions. Gas estimation can fail when execution would revert.",
          "references": [
            {
              "label": "Ethereum gas",
              "url": "https://ethereum.org/en/developers/docs/gas/"
            }
          ],
          "focus": "evm"
        },
        {
          "category": "General",
          "question": "What is reentrancy?",
          "answer": "Reentrancy happens when an external call reenters the vulnerable contract before state is updated. Prevent it with checks-effects-interactions, reentrancy guards, and careful external-call design.",
          "references": [
            {
              "label": "Solidity security considerations",
              "url": "https://docs.soliditylang.org/en/latest/security-considerations.html"
            }
          ],
          "focus": "evm"
        },
        {
          "category": "General",
          "question": "How test smart-contract integration?",
          "answer": "Use fast local node tests, contract unit tests, fork tests for real protocol state, and end-to-end tests against ephemeral environments. Test success, revert, nonce, gas, events, and finality behavior.",
          "references": [
            {
              "label": "Foundry",
              "url": "https://book.getfoundry.sh/"
            },
            {
              "label": "Hardhat",
              "url": "https://hardhat.org/docs"
            }
          ],
          "focus": "signer"
        },
        {
          "category": "General",
          "question": "Storage vs memory vs calldata?",
          "answer": "Storage persists contract state, memory is temporary mutable data during execution, and calldata is read-only input data for external calls. Location affects gas and mutation semantics.",
          "references": [
            {
              "label": "Solidity data locations",
              "url": "https://docs.soliditylang.org/en/latest/types.html#data-location"
            }
          ],
          "focus": "evm"
        }
      ],
      "sections": [
        {
          "title": "Ethereum & Smart Contracts",
          "body": "### What is a Smart Contract?\n\nA smart contract is **immutable, self-executing code** deployed to the blockchain. Once deployed:\n- **Code cannot change** — bugs cannot be patched after deployment\n- **State can change** — data stored in contract can be modified via function calls\n- **Anyone can call** — permissionless (access control must be built into code)\n- **Deterministic** — same input always gives same output across all nodes\n- **Trustless** — rules enforced by code, not a third party\n\n```solidity\n// SPDX-License-Identifier: MIT\npragma solidity ^0.8.20;\n\ncontract Token {\n    mapping(address => uint256) public balances;\n    uint256 public totalSupply;\n\n    constructor(uint256 _supply) {\n        totalSupply = _supply;\n        balances[msg.sender] = _supply;\n    }\n\n    function transfer(address to, uint256 amount) external returns (bool) {\n        require(balances[msg.sender] >= amount, \"Insufficient balance\");\n        balances[msg.sender] -= amount;\n        balances[to] += amount;\n        return true;\n    }\n}\n```\n\n### EVM (Ethereum Virtual Machine)\n\nThe EVM is a sandboxed, quasi-Turing-complete stack-based VM that executes smart contract bytecode. Every EVM node runs the same computation and must agree on the result (consensus).\n\n**Key global variables:**\n| Variable | Type | Meaning |\n|---|---|---|\n| `msg.sender` | `address` | Address calling the current function |\n| `msg.value` | `uint256` | ETH (in wei) sent with the call |\n| `msg.data` | `bytes` | Complete calldata |\n| `block.timestamp` | `uint256` | Current block timestamp (can be manipulated by miner ±15s) |\n| `block.number` | `uint256` | Current block number |\n| `tx.origin` | `address` | Original transaction initiator (never use for auth — phishing risk) |"
        },
        {
          "title": "EVM Transaction Lifecycle E2E",
          "body": "**How to manage a transaction end-to-end on EVM Blockchain:**\n\n```mermaid\nsequenceDiagram\n    participant Backend as Java Backend\n    participant Web3j as Web3j SDK\n    participant Node as EVM Node (Infura / Alchemy / own)\n    participant Mempool\n    participant Validator\n    participant Blockchain\n\n    Backend->>Web3j: Build: to=contractAddr, data=encodedFnCall, value=0\n    Web3j->>Web3j: Estimate gas (eth_estimateGas)\n    Web3j->>Web3j: Get nonce (eth_getTransactionCount)\n    Web3j->>Web3j: Sign with private key (ECDSA secp256k1)\n    Web3j->>Node: eth_sendRawTransaction(signedTx)\n    Node->>Mempool: Broadcast to P2P network\n    Mempool->>Validator: Selected (based on gas price / priority fee)\n    Validator->>Blockchain: Included in block N\n    Blockchain-->>Node: Transaction receipt available\n    Node-->>Backend: Receipt {txHash, blockNumber, status, gasUsed, logs}\n```\n\n### Java / Web3j Implementation\n\n```java\n// 1. Connect to node\nWeb3j web3 = Web3j.build(new HttpService(System.getenv(\"RPC_URL\")));\n\n// 2. Load credentials (NEVER hardcode private keys)\nCredentials credentials = Credentials.create(System.getenv(\"WALLET_PK\"));\n// In production: use KMS / HSM. AWS KMS example:\n// Credentials credentials = KMSSigner.fromKeyId(kmsKeyId, kmsClient);\n\n// 3. Load contract (generated from ABI via Web3j codegen)\nMyContract contract = MyContract.load(\n    contractAddress,\n    web3,\n    credentials,\n    new DefaultGasProvider()\n);\n\n// 4. Call state-changing function (sends transaction)\ntry {\n    TransactionReceipt receipt = contract.transfer(recipientAddress, amount).send();\n\n    // 5. Validate receipt\n    if (!receipt.isStatusOK()) {\n        String reason = receipt.getRevertReason();\n        throw new BlockchainTransactionException(\"Reverted: \" + reason);\n    }\n\n    // 6. Parse events from logs\n    List<MyContract.TransferEventResponse> events = contract.getTransferEvents(receipt);\n    events.forEach(e -> log.info(\"Transfer: {} -> {} : {}\", e.from, e.to, e.amount));\n\n    log.info(\"Tx: {} | Block: {} | Gas used: {}\",\n        receipt.getTransactionHash(),\n        receipt.getBlockNumber(),\n        receipt.getGasUsed());\n\n} catch (TransactionException e) {\n    log.error(\"Transaction failed: {}\", e.getMessage());\n    throw new BlockchainException(e);\n}\n```\n\n### Nonce Management\n\nEach account has a nonce (transaction sequence counter). Transactions must be sequential.\n\n```java\n// Get current nonce\nBigInteger nonce = web3.ethGetTransactionCount(\n    credentials.getAddress(),\n    DefaultBlockParameterName.PENDING  // use PENDING to account for in-flight txs\n).send().getTransactionCount();\n\n// For concurrent transactions: use a nonce manager\nNonceManager nonceManager = new ContractGasProvider.NonceManager(web3, credentials.getAddress());\n// Increment atomically before each tx; retry on nonce collision (error code -32000)\n```\n\n### Gas Management\n\n```java\n// Estimate gas before sending\nEthEstimateGas estimate = web3.ethEstimateGas(\n    Transaction.createFunctionCallTransaction(\n        credentials.getAddress(), null, null, null, contractAddress, encodedFunction\n    )\n).send();\n\nBigInteger gasLimit = estimate.getAmountUsed()\n    .multiply(BigInteger.valueOf(120))\n    .divide(BigInteger.valueOf(100)); // +20% buffer for safety\n\n// EIP-1559 gas pricing (London fork)\nBigInteger maxPriorityFeePerGas = web3.ethMaxPriorityFeePerGas().send().getMaxPriorityFeePerGas();\nBigInteger baseFee = web3.ethGetBlockByNumber(LATEST, false).send().getBlock().getBaseFeePerGas();\nBigInteger maxFeePerGas = baseFee.multiply(BigInteger.TWO).add(maxPriorityFeePerGas);\n```\n\n### Wait for Confirmation\n\n```java\n// Wait for N block confirmations before trusting finality\nTransactionReceiptProcessor receiptProcessor = new PollingTransactionReceiptProcessor(\n    web3,\n    1_000,     // poll every 1 second\n    60         // max 60 attempts (60s timeout)\n);\nTransactionReceipt receipt = receiptProcessor.waitForTransactionReceipt(txHash);\n\n// For high-value transactions, wait for more confirmations\nint currentBlock = web3.ethBlockNumber().send().getBlockNumber().intValue();\nint txBlock = receipt.getBlockNumber().intValue();\nwhile (currentBlock - txBlock < requiredConfirmations) {\n    Thread.sleep(12_000); // Ethereum avg block time ~12s\n    currentBlock = web3.ethBlockNumber().send().getBlockNumber().intValue();\n}\n```"
        },
        {
          "title": "Transaction Revert — What Happens?",
          "body": "When a transaction reverts:\n- **All state changes are rolled back** — as if the transaction never happened\n- **The transaction is still included in the block** — it's a permanent record\n- **Gas consumed is NOT refunded** — validator gets paid for the computation up to the revert point\n- **Receipt status = 0** (failure) vs 1 (success)\n- **Remaining gas (after revert) IS refunded** to the sender\n\n```mermaid\nflowchart TD\n    TX[Transaction submitted] --> EVM[EVM executes byte by byte]\n    EVM --> Check{Condition fails?\\nrequire / revert / assert}\n    Check -->|No| Continue[Continue execution]\n    Continue --> Commit[All state changes committed\\nEvents emitted\\nStatus = 0x1 SUCCESS]\n    Check -->|Yes| Revert[State rolled back to pre-tx snapshot\\nGas used up to here is CONSUMED\\nStatus = 0x0 FAILURE\\nRevert reason logged]\n```\n\n### require vs revert vs assert\n\n```solidity\n// require: input validation, expected business rule violation\n// Refunds remaining gas. Use for recoverable conditions.\nrequire(balance >= amount, \"Insufficient balance\");         // string message\nrequire(balance >= amount, Errors.INSUFFICIENT_BALANCE);   // custom error (cheaper)\n\n// Custom errors (Solidity 0.8.4+) — preferred, ~50% cheaper in gas\nerror InsufficientBalance(uint256 available, uint256 required);\nif (balance < amount) revert InsufficientBalance(balance, amount);\n\n// revert: explicit revert, same gas behavior as require\nrevert(\"Something went wrong\");\nrevert CustomError(param1, param2);\n\n// assert: invariant check — should NEVER be false in correct code\n// Uses all remaining gas if triggered (indicates a bug)\nassert(totalSupply == sumOfBalances); // invariant\n```\n\n### Handling Reverts in Java (Web3j)\n\n```java\n// Always check receipt status — a confirmed transaction CAN be status=0\nTransactionReceipt receipt = contract.doSomething().send();\n\nif (!receipt.isStatusOK()) {\n    // Decode revert reason\n    String reason = receipt.getRevertReason();          // Web3j decodes if possible\n    log.error(\"Transaction reverted: {}\", reason);\n    // Parse custom error from receipt data manually if needed\n    throw new ContractRevertException(reason);\n}\n\n// For view/pure functions (no state change): exception thrown directly\ntry {\n    BigInteger balance = contract.balanceOf(address).send();\n} catch (ContractCallException e) {\n    // Contract reverted in call context\n    log.error(\"Contract call failed: {}\", e.getMessage());\n}\n\n// Event-based: check for failure events\nList<MyContract.TransferFailedEventResponse> failures = contract.getTransferFailedEvents(receipt);\nif (!failures.isEmpty()) {\n    handleFailure(failures.get(0));\n}\n```\n\n### Revert in Batch Transactions (Multicall)\nA single failing call in a Multicall reverting cascades to all calls in the batch if not handled carefully. Use `tryAggregate` for partial success."
        },
        {
          "title": "Testing API Integration with Smart Contracts",
          "body": "### Testing Pyramid for Blockchain\n\n```\n        E2E Tests (testnet)\n       ─────────────────────\n      Integration Tests (local node)\n     ───────────────────────────────\n    Unit Tests (Foundry/Hardhat)\n   ─────────────────────────────────\n```\n\n### Strategy 1: Local Node + Testcontainers (Java Integration Tests)\n\n```java\n@Testcontainers\n@SpringBootTest\nclass TokenServiceIntegrationTest {\n\n    @Container\n    static GenericContainer<?> ganache = new GenericContainer<>(\"trufflesuite/ganache:v7.9.0\")\n        .withExposedPorts(8545)\n        .withCommand(\n            \"--deterministic\",     // fixed mnemonic → predictable addresses\n            \"--accounts=10\",\n            \"--chainId=1337\"\n        );\n\n    private Web3j web3;\n    private TokenContract token;\n    private Credentials deployer;\n\n    @BeforeEach\n    void setUp() throws Exception {\n        String rpcUrl = \"http://localhost:\" + ganache.getMappedPort(8545);\n        web3 = Web3j.build(new HttpService(rpcUrl));\n\n        // Ganache deterministic account #0\n        deployer = Credentials.create(\"0x4f3edf983ac636a65a842ce7c78d9aa706d3b113b8a5b29f0a1efad0b5c836f7\");\n\n        // Deploy contract fresh for each test\n        token = TokenContract.deploy(web3, deployer, new DefaultGasProvider(),\n            BigInteger.valueOf(1_000_000L)).send();\n    }\n\n    @Test\n    void transfer_happyPath_shouldUpdateBalances() throws Exception {\n        String recipient = \"0xFFcf8FDEE72ac11b5c542428B35EEF5769C409f0\";\n        BigInteger amount = BigInteger.valueOf(1000);\n\n        TransactionReceipt receipt = token.transfer(recipient, amount).send();\n\n        assertTrue(receipt.isStatusOK(), \"Transfer should succeed\");\n        assertEquals(amount, token.balanceOf(recipient).send());\n        assertEquals(BigInteger.valueOf(999_000), token.balanceOf(deployer.getAddress()).send());\n    }\n\n    @Test\n    void transfer_insufficientBalance_shouldRevert() {\n        String recipient = \"0xFFcf8FDEE72ac11b5c542428B35EEF5769C409f0\";\n        BigInteger tooMuch = BigInteger.valueOf(2_000_000); // more than supply\n\n        Exception ex = assertThrows(ContractCallException.class, () ->\n            token.transfer(recipient, tooMuch).send()\n        );\n        assertThat(ex.getMessage()).contains(\"Insufficient balance\");\n    }\n\n    @Test\n    void transfer_emitsTransferEvent() throws Exception {\n        TransactionReceipt receipt = token.transfer(\n            \"0xFFcf8FDEE72ac11b5c542428B35EEF5769C409f0\",\n            BigInteger.valueOf(500)\n        ).send();\n\n        List<TokenContract.TransferEventResponse> events = token.getTransferEvents(receipt);\n        assertThat(events).hasSize(1);\n        assertEquals(deployer.getAddress(), events.get(0).from.toLowerCase());\n        assertEquals(BigInteger.valueOf(500), events.get(0).amount);\n    }\n\n    @AfterEach\n    void tearDown() {\n        web3.shutdown();\n    }\n}\n```\n\n### Strategy 2: Foundry Unit Tests (Solidity — Fastest)\n\n```solidity\n// SPDX-License-Identifier: MIT\npragma solidity ^0.8.20;\n\nimport {Test, console} from \"forge-std/Test.sol\";\nimport {Token} from \"../src/Token.sol\";\n\ncontract TokenTest is Test {\n    Token token;\n    address alice = makeAddr(\"alice\");\n    address bob   = makeAddr(\"bob\");\n\n    function setUp() public {\n        token = new Token(1_000_000);\n        // Give alice some tokens\n        token.transfer(alice, 10_000);\n    }\n\n    function test_Transfer_Success() public {\n        vm.prank(alice);  // next call comes from alice\n        token.transfer(bob, 1_000);\n\n        assertEq(token.balanceOf(alice), 9_000);\n        assertEq(token.balanceOf(bob), 1_000);\n    }\n\n    function test_Transfer_RevertOnInsufficientBalance() public {\n        vm.prank(alice);\n        vm.expectRevert(\"Insufficient balance\");\n        token.transfer(bob, 999_999); // more than alice has\n    }\n\n    function test_Transfer_EmitsEvent() public {\n        vm.prank(alice);\n        vm.expectEmit(true, true, false, true);\n        emit Token.Transfer(alice, bob, 1_000);\n        token.transfer(bob, 1_000);\n    }\n\n    // Fuzz testing — Foundry runs with random inputs automatically\n    function testFuzz_Transfer_NeverExceedsSupply(uint256 amount) public {\n        amount = bound(amount, 0, token.balanceOf(alice));\n        vm.prank(alice);\n        token.transfer(bob, amount);\n        assertLe(token.balanceOf(bob), token.totalSupply());\n    }\n\n    // Fork test against real mainnet state\n    function test_ForkMainnet() public {\n        vm.createSelectFork(vm.envString(\"MAINNET_RPC_URL\"), 18_000_000); // pin block\n        address dai = 0x6B175474E89094C44Da98b954EedeAC495271d0F;\n        // Test against real deployed DAI\n    }\n}\n```\n\n```bash\nforge test -vvv                         # run all tests\nforge test --match-test test_Transfer   # specific test\nforge coverage                          # code coverage report\nforge fuzz --runs 10000                 # more fuzz iterations\n```\n\n### Strategy 3: Hardhat + Mainnet Fork (JavaScript/TypeScript)\n\n```typescript\n// hardhat.config.ts\nnetworks: {\n  hardhat: {\n    forking: {\n      url: process.env.MAINNET_RPC_URL!,\n      blockNumber: 18_000_000   // pin block for deterministic tests\n    }\n  }\n}\n\n// test/Token.test.ts\ndescribe(\"Token\", () => {\n  let token: Token;\n  let owner: SignerWithAddress;\n  let alice: SignerWithAddress;\n\n  beforeEach(async () => {\n    [owner, alice] = await ethers.getSigners();\n    const TokenFactory = await ethers.getContractFactory(\"Token\");\n    token = await TokenFactory.deploy(1_000_000);\n    await token.waitForDeployment();\n  });\n\n  it(\"should transfer tokens\", async () => {\n    await token.transfer(alice.address, 1000);\n    expect(await token.balanceOf(alice.address)).to.equal(1000);\n  });\n\n  it(\"should revert on insufficient balance\", async () => {\n    await expect(token.connect(alice).transfer(owner.address, 999_999))\n      .to.be.revertedWith(\"Insufficient balance\");\n  });\n});\n```\n\n### Testing Checklist\n- [ ] Happy path: correct state changes + event emission\n- [ ] Revert cases: all `require`/`revert` conditions\n- [ ] Access control: unauthorized callers revert\n- [ ] Edge cases: zero amounts, max values, self-transfers\n- [ ] Reentrancy: recursive call attempts\n- [ ] Gas usage: track gas costs for optimization\n- [ ] Fuzz testing: random inputs find unexpected edge cases"
        },
        {
          "title": "Solidity Language Fundamentals",
          "body": "### Static vs Dynamic Typing\nSolidity is **statically typed**. All variable types declared at compile time. The compiler catches type errors before deployment — critical since contracts are immutable post-deploy.\n\n### Data Locations\n\n```solidity\n// storage: persisted on-chain. Most expensive (cold read: 2100 gas, warm: 100 gas)\nuint256 public counter;                    // storage by default for state vars\nmapping(address => uint256) public balances;\n\n// memory: temporary, function scope. Cheap (3 gas/byte)\nfunction process(string memory name) public pure returns (string memory) {\n    bytes memory data = abi.encode(name);  // memory\n    return string(data);\n}\n\n// calldata: read-only, external function params. Cheapest (1 gas/byte)\nfunction bulkTransfer(address[] calldata recipients, uint256[] calldata amounts) external {\n    // calldata cannot be modified — that's fine for input params\n}\n\n// stack: local value types (uint, bool, bytes32). Free.\nuint256 localVar = 42; // on stack\n```\n\n### Value vs Reference Types\n- **Value types** (stored directly): `uint`, `int`, `bool`, `bytes1`-`bytes32`, `address`, enums\n- **Reference types** (pointer, must specify location): arrays, `bytes`, `string`, `mapping`, `struct`"
        },
        {
          "title": "Data Types & Storage",
          "body": "```solidity\n// Unsigned integers (0 to 2^N - 1)\nuint8 small = 255;        // 0-255\nuint256 big = 1e18;       // 0 - 2^256-1 (default uint)\n\n// Signed integers\nint256 signed = -100;\n\n// Fixed-point: NOT fully supported — use integers × 1e18 for decimals\nuint256 ONE_ETH = 1e18;   // 1 ETH = 10^18 wei\n\n// Address\naddress owner;                       // 20-byte Ethereum address\naddress payable recipient;           // can receive ETH\nrecipient.transfer(1 ether);         // send ETH (2300 gas stipend, reverts on fail)\n(bool ok,) = recipient.call{value: 1 ether}(\"\"); // recommended: manual check\n\n// Bytes\nbytes32 hash = keccak256(abi.encodePacked(sender, amount, nonce));\nbytes   dynamic;    // dynamic size, more expensive\n\n// Mapping — key-value store (not iterable, no length)\nmapping(address => uint256) public balances;\nmapping(address => mapping(address => uint256)) public allowances; // nested\n\n// Struct\nstruct Order {\n    address buyer;\n    uint256 amount;\n    uint256 expiry;\n    OrderStatus status;\n}\n\n// Enum\nenum OrderStatus { PENDING, CONFIRMED, SHIPPED, CANCELLED }\n\n// Arrays\nuint256[] dynamic;               // push/pop, length\nuint256[10] fixed_arr;           // fixed size\naddress[] public buyers;\nbuyers.push(msg.sender);\nbuyers.pop();\ndelete buyers[0];                // sets to default value, doesn't shrink\n```\n\n**Storage packing — save gas by fitting multiple vars in one 32-byte slot:**\n```solidity\n// BAD: 3 slots (each var takes full 32 bytes)\nuint256 a;\nuint128 b;\nuint128 c;\n\n// GOOD: 2 slots (b and c packed in same slot)\nuint256 a;\nuint128 b;\nuint128 c; // b and c share one slot = saves 1 SSTORE (20,000 gas)\n```"
        },
        {
          "title": "Functions, Visibility & Modifiers",
          "body": "### Visibility\n| Modifier | Callable from | Notes |\n|---|---|---|\n| `external` | Outside contract only | Cheaper for large array params (reads from calldata) |\n| `public` | Anywhere | Generates getter for state vars; slightly more expensive |\n| `internal` | This + derived contracts | No external access |\n| `private` | This contract only | Still readable on-chain — not truly secret |\n\n### State Mutability\n```solidity\nfunction readAndWrite() external { state = 1; }          // default: reads+writes\nfunction readOnly() external view returns (uint256) { return state; } // no writes (free call)\nfunction pureCompute(uint a) external pure returns (uint) { return a * 2; } // no state access\nfunction receiveETH() external payable { balance += msg.value; } // can receive ETH\n```\n\n### Modifiers\n```solidity\nmodifier onlyOwner() {\n    require(msg.sender == owner, \"Not owner\");\n    _;   // placeholder for function body\n}\n\nmodifier validAmount(uint256 amount) {\n    require(amount > 0 && amount <= maxAmount, \"Invalid amount\");\n    _;\n}\n\nmodifier nonReentrant() {\n    require(!_locked, \"Reentrant call\");\n    _locked = true;\n    _;\n    _locked = false;\n}\n\nfunction withdraw(uint256 amount)\n    external\n    onlyOwner\n    validAmount(amount)\n    nonReentrant    // modifiers applied in order, bodies execute in reverse\n{\n    payable(msg.sender).transfer(amount);\n}\n```"
        },
        {
          "title": "Gas & Optimization",
          "body": "**Gas** = fee for computational work. Paid in ETH = gas used × gas price (Gwei).\n\n| Operation | Gas cost (approx) |\n|---|---|\n| SSTORE (new value) | 20,000 |\n| SSTORE (update existing) | 2,900 |\n| SLOAD (cold) | 2,100 |\n| SLOAD (warm, same tx) | 100 |\n| MLOAD/MSTORE | 3 |\n| ADD, SUB | 3 |\n| SHA3 (keccak256) | 30 + 6/word |\n| CREATE (deploy) | 32,000 + bytecode cost |\n| CALL (to account) | 21,000 base |\n\n**Optimization techniques:**\n```solidity\n// 1. Custom errors instead of strings (~50% cheaper)\nerror Unauthorized(address caller);       // cheaper than: require(..., \"Unauthorized\")\nif (msg.sender != owner) revert Unauthorized(msg.sender);\n\n// 2. Cache storage reads in memory\nfunction sumItems() public view returns (uint256 total) {\n    uint256 len = items.length;         // cache: 1 SLOAD\n    for (uint256 i = 0; i < len; ++i) { // not items.length (SLOAD each iter)\n        total += items[i].value;\n    }\n}\n\n// 3. Pack structs (fit in 32-byte slots)\nstruct Packed { uint128 a; uint128 b; } // 1 slot\nstruct Unpacked { uint256 a; uint256 b; } // 2 slots\n\n// 4. Use calldata for read-only external params\nfunction process(uint256[] calldata data) external { ... } // vs memory\n\n// 5. Use events instead of storage for historical data\nemit OrderCreated(orderId, buyer, amount); // much cheaper than writing to storage\n\n// 6. Short-circuit conditions\nrequire(isActive && userBalance >= amount); // fast fail early\n\n// 7. Avoid unbounded loops — gas limit risk\n// Instead of looping all items, use mappings for O(1) access\n```"
        },
        {
          "title": "Security Patterns & Common Attacks",
          "body": "### Reentrancy Attack\n\n```solidity\n// VULNERABLE: external call before state update\ncontract Vulnerable {\n    mapping(address => uint256) balances;\n\n    function withdraw() external {\n        uint256 amount = balances[msg.sender];\n        (bool ok,) = msg.sender.call{value: amount}(\"\"); // attacker re-enters here!\n        require(ok);\n        balances[msg.sender] = 0; // too late — attacker drained all funds\n    }\n}\n\n// SAFE: Checks-Effects-Interactions (CEI) pattern\ncontract Safe {\n    mapping(address => uint256) balances;\n    bool private locked;\n\n    modifier noReentrant() {\n        require(!locked, \"Reentrancy\");\n        locked = true;\n        _;\n        locked = false;\n    }\n\n    function withdraw() external noReentrant {\n        uint256 amount = balances[msg.sender]; // 1. CHECK\n        balances[msg.sender] = 0;              // 2. EFFECT (update state first!)\n        (bool ok,) = msg.sender.call{value: amount}(\"\"); // 3. INTERACTION last\n        require(ok, \"Transfer failed\");\n    }\n}\n```\n\n### tx.origin vs msg.sender\n```solidity\n// NEVER use tx.origin for authentication — phishing attack vector\nfunction badAuth() external {\n    require(tx.origin == owner); // attacker trick: user → AttackContract → YourContract\n    // tx.origin is user (owner), msg.sender is AttackContract\n}\n\n// ALWAYS use msg.sender\nfunction goodAuth() external {\n    require(msg.sender == owner);\n}\n```\n\n### Integer Overflow/Underflow\nSolidity 0.8.0+ has built-in overflow checks (revert on overflow). Pre-0.8 needed SafeMath.\n```solidity\n// In 0.8+: this reverts automatically\nuint8 x = 255;\nx += 1; // reverts with arithmetic overflow\n\n// Use unchecked{} only when you know overflow is impossible (gas optimization)\nunchecked { counter++; } // safe if we know it won't overflow\n```\n\n### Front-Running / MEV\nValidators can reorder transactions. Commit-reveal scheme mitigates:\n```solidity\nmapping(address => bytes32) public commitments;\n\nfunction commit(bytes32 hash) external {\n    commitments[msg.sender] = hash;       // submit hashed bid\n}\n\nfunction reveal(uint256 bid, bytes32 salt) external {\n    bytes32 hash = keccak256(abi.encodePacked(bid, salt));\n    require(hash == commitments[msg.sender], \"Invalid reveal\");\n    // process bid\n}\n```"
        },
        {
          "title": "Events & Logging",
          "body": "Events are the cheapest way to store data — written to transaction logs (not state). ~1/20th the cost of storage.\n\n```solidity\n// Indexed params → searchable (up to 3 per event)\n// Non-indexed → in `data` field (cheaper, not searchable)\nevent Transfer(\n    address indexed from,\n    address indexed to,\n    uint256 amount          // not indexed\n);\n\nevent OrderCreated(\n    uint256 indexed orderId,\n    address indexed buyer,\n    uint256 indexed productId,\n    uint256 quantity,\n    uint256 price\n);\n\n// Emit\nemit Transfer(msg.sender, recipient, amount);\n```\n\n**Listening in Java (Web3j):**\n```java\n// Subscribe to all future Transfer events\ncontract.transferEventFlowable(\n    DefaultBlockParameterName.LATEST,\n    DefaultBlockParameterName.LATEST\n).subscribe(event -> {\n    log.info(\"Transfer: {} -> {} : {}\", event.from, event.to, event.amount);\n    // Update off-chain database, trigger downstream processes\n}, error -> log.error(\"Event subscription error\", error));\n\n// Query historical events\nEthFilter filter = new EthFilter(\n    new DefaultBlockParameter(BigInteger.valueOf(startBlock)),\n    DefaultBlockParameterName.LATEST,\n    contractAddress\n);\nfilter.addSingleTopic(EventEncoder.encode(TokenContract.TRANSFER_EVENT));\n\nList<EthLog.LogResult> logs = web3.ethGetLogs(filter).send().getLogs();\n```"
        },
        {
          "title": "Contract Interactions & Interfaces",
          "body": "```solidity\n// Always interact via interface (type-safe, no need for full contract)\ninterface IERC20 {\n    function transfer(address to, uint256 amount) external returns (bool);\n    function balanceOf(address account) external view returns (uint256);\n    function approve(address spender, uint256 amount) external returns (bool);\n    function transferFrom(address from, address to, uint256 amount) external returns (bool);\n}\n\ncontract DeFiProtocol {\n    function depositTokens(address tokenAddr, uint256 amount) external {\n        IERC20 token = IERC20(tokenAddr);\n        require(token.transferFrom(msg.sender, address(this), amount), \"Transfer failed\");\n        // process deposit\n    }\n}\n```\n\n**Low-level calls:**\n```solidity\n// call — external call; can send ETH; returns (bool, bytes)\n(bool success, bytes memory data) = target.call{value: ethAmount}(\n    abi.encodeWithSignature(\"functionName(uint256)\", arg)\n);\nrequire(success, \"Call failed\");\n\n// delegatecall — runs target's code in caller's storage context (proxy pattern)\n// DANGER: storage layout must match\n(bool ok, ) = implementation.delegatecall(msg.data);\n```"
        },
        {
          "title": "Upgradeability Patterns",
          "body": "Smart contracts are immutable — but you can build upgradeability into the architecture.\n\n### Transparent Proxy Pattern\n```mermaid\nflowchart LR\n    User -->|call| Proxy[Proxy Contract\\nstores state + delegates]\n    Proxy -->|delegatecall| Logic[Logic Contract\\ncontains implementation]\n    Admin -->|upgrade| Proxy\n    Proxy -->|after upgrade delegatecall| NewLogic[New Logic Contract]\n```\n\n```solidity\n// Proxy stores address of implementation\ncontract Proxy {\n    address public implementation;\n    address public admin;\n\n    fallback() external payable {\n        // delegate all calls to implementation\n        (bool ok, ) = implementation.delegatecall(msg.data);\n        require(ok);\n    }\n\n    function upgrade(address newImpl) external {\n        require(msg.sender == admin, \"Only admin\");\n        implementation = newImpl;\n    }\n}\n```\n\n**Critical:** proxy and implementation must have **identical storage layout** (same order of state variables). Storage layout mismatch = corrupted state.\n\n**OpenZeppelin's UUPS and Transparent Proxy** are industry standards — use them instead of rolling your own."
        }
      ],
      "references": [
        {
          "label": "Ethereum transactions",
          "url": "https://ethereum.org/en/developers/docs/transactions/"
        },
        {
          "label": "Solidity errors",
          "url": "https://docs.soliditylang.org/en/latest/control-structures.html#error-handling"
        },
        {
          "label": "Solidity error handling",
          "url": "https://docs.soliditylang.org/en/latest/control-structures.html#error-handling"
        },
        {
          "label": "Ethereum accounts",
          "url": "https://ethereum.org/en/developers/docs/accounts/"
        },
        {
          "label": "Ethereum gas",
          "url": "https://ethereum.org/en/developers/docs/gas/"
        },
        {
          "label": "Solidity security considerations",
          "url": "https://docs.soliditylang.org/en/latest/security-considerations.html"
        },
        {
          "label": "Foundry",
          "url": "https://book.getfoundry.sh/"
        },
        {
          "label": "Hardhat",
          "url": "https://hardhat.org/docs"
        },
        {
          "label": "Solidity data locations",
          "url": "https://docs.soliditylang.org/en/latest/types.html#data-location"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Solidity & Blockchain visual model",
          "diagram": "../diagrams/evm-transaction-lifecycle.html",
          "nodes": [
            {
              "id": "signer",
              "label": "Signer / Web3j",
              "sublabel": "key + nonce",
              "explanation": "The client builds, signs, and submits a transaction with account nonce and gas parameters.",
              "type": "external"
            },
            {
              "id": "rpc",
              "label": "RPC Node",
              "sublabel": "validation + broadcast",
              "explanation": "The RPC node validates basic transaction shape and forwards it to the network.",
              "type": "security"
            },
            {
              "id": "mempool",
              "label": "Mempool",
              "sublabel": "pending transactions",
              "explanation": "Pending transactions wait for inclusion and may be replaced according to nonce/fee rules.",
              "type": "messagebus"
            },
            {
              "id": "validator",
              "label": "Validator",
              "sublabel": "block inclusion",
              "explanation": "A validator selects and executes transactions in a block.",
              "type": "cloud"
            },
            {
              "id": "evm",
              "label": "EVM Execution",
              "sublabel": "state transition",
              "explanation": "The EVM executes bytecode, consumes gas, writes state, emits logs, or reverts.",
              "type": "backend"
            },
            {
              "id": "receipt",
              "label": "Receipt + Finality",
              "sublabel": "status + logs + confirmations",
              "explanation": "The receipt exposes status, gas used, contract address, and event logs; confidence grows with confirmations.",
              "type": "database"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "signer",
          "label": "Signer / Web3j",
          "sublabel": "key + nonce",
          "explanation": "The client builds, signs, and submits a transaction with account nonce and gas parameters.",
          "type": "external"
        },
        {
          "id": "rpc",
          "label": "RPC Node",
          "sublabel": "validation + broadcast",
          "explanation": "The RPC node validates basic transaction shape and forwards it to the network.",
          "type": "security"
        },
        {
          "id": "mempool",
          "label": "Mempool",
          "sublabel": "pending transactions",
          "explanation": "Pending transactions wait for inclusion and may be replaced according to nonce/fee rules.",
          "type": "messagebus"
        },
        {
          "id": "validator",
          "label": "Validator",
          "sublabel": "block inclusion",
          "explanation": "A validator selects and executes transactions in a block.",
          "type": "cloud"
        },
        {
          "id": "evm",
          "label": "EVM Execution",
          "sublabel": "state transition",
          "explanation": "The EVM executes bytecode, consumes gas, writes state, emits logs, or reverts.",
          "type": "backend"
        },
        {
          "id": "receipt",
          "label": "Receipt + Finality",
          "sublabel": "status + logs + confirmations",
          "explanation": "The receipt exposes status, gas used, contract address, and event logs; confidence grows with confirmations.",
          "type": "database"
        }
      ]
    },
    {
      "id": "ai-engineering-foundations",
      "title": "AI Engineering Foundations",
      "category": "ai",
      "summary": "LLM foundations, adaptation, RAG, agents, reasoning, and evaluation.",
      "sourcePath": "../ai/ai-engineering-foundations.md",
      "diagram": "../diagrams/ai-engineering-foundations.html",
      "questions": [
        {
          "category": "General",
          "question": "How does an LLM generate text?",
          "answer": "It tokenizes input, represents tokens as vectors, applies Transformer layers to model context, and repeatedly samples the next token from a probability distribution until a stop condition. Decoding settings control determinism, diversity, and length.",
          "references": [
            {
              "label": "Vaswani et al., *Attention Is All You Need*",
              "url": "https://arxiv.org/abs/1706.03762"
            },
            {
              "label": "Hugging Face, *Generation Strategies*",
              "url": "https://huggingface.co/docs/transformers/en/generation_strategies"
            }
          ],
          "focus": "pretrain"
        },
        {
          "category": "General",
          "question": "What is the difference between pre-training, SFT, and RLHF?",
          "answer": "Pre-training learns broad statistical language structure from large corpora; SFT teaches instruction-following from demonstrations; RLHF or related preference optimization aligns outputs with human or verifier preferences.",
          "references": [
            {
              "label": "Ouyang et al., *Training language models to follow instructions with human feedback*",
              "url": "https://arxiv.org/abs/2203.02155"
            },
            {
              "label": "Rafailov et al., *Direct Preference Optimization*",
              "url": "https://arxiv.org/abs/2305.18290"
            }
          ],
          "focus": "pretrain"
        },
        {
          "category": "General",
          "question": "Greedy decoding vs sampling?",
          "answer": "Greedy chooses the highest-probability token each step and is deterministic but repetitive; sampling introduces controlled randomness. Temperature scales logits, top-k limits the candidate count, and top-p limits cumulative probability mass.",
          "references": [
            {
              "label": "Hugging Face, *Generation Strategies*",
              "url": "https://huggingface.co/docs/transformers/en/generation_strategies"
            }
          ],
          "focus": "pretrain"
        },
        {
          "category": "General",
          "question": "Why is beam search uncommon for open-ended chat?",
          "answer": "Beam search optimizes sequence probability, which often favors generic, repetitive text. Open-ended generation usually uses sampling methods because diversity and naturalness matter more than maximum likelihood.",
          "references": [
            {
              "label": "Hugging Face, *Generation Strategies*",
              "url": "https://huggingface.co/docs/transformers/en/generation_strategies"
            }
          ],
          "focus": "app"
        },
        {
          "category": "General",
          "question": "When should you prompt, use RAG, or fine-tune?",
          "answer": "Prompt for instructions and reasoning scaffolding, use RAG when answers depend on private or changing facts, and fine-tune when stable behavior, format, style, or domain decisions cannot be reliably induced through context. Production systems often combine all three.",
          "references": [
            {
              "label": "Lewis et al., *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*",
              "url": "https://arxiv.org/abs/2005.11401"
            },
            {
              "label": "OpenAI, *Fine-tuning guide*",
              "url": "https://platform.openai.com/docs/guides/fine-tuning"
            }
          ],
          "focus": "adapt"
        },
        {
          "category": "General",
          "question": "What is LoRA?",
          "answer": "Low-Rank Adaptation freezes the base model and trains small low-rank matrices inserted into selected layers, reducing trainable parameters and infrastructure cost compared with full fine-tuning.",
          "references": [
            {
              "label": "Hu et al., *LoRA: Low-Rank Adaptation of Large Language Models*",
              "url": "https://arxiv.org/abs/2106.09685"
            }
          ],
          "focus": "finetune"
        },
        {
          "category": "General",
          "question": "What is context engineering?",
          "answer": "The deliberate construction of model input: instructions, examples, retrieved facts, tool state, memory, constraints, and output schema. It also includes compaction, ordering, provenance, and removal of stale or irrelevant context.",
          "references": [
            {
              "label": "Anthropic, *Prompt engineering overview*",
              "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview"
            }
          ],
          "focus": "prompt"
        },
        {
          "category": "General",
          "question": "Zero-shot vs few-shot prompting?",
          "answer": "Zero-shot gives only the task instruction; few-shot adds examples that demonstrate format, tone, edge cases, or reasoning structure. Few-shot improves consistency but consumes tokens and can overfit the examples.",
          "references": [
            {
              "label": "Anthropic, *Prompt engineering overview*",
              "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview"
            }
          ],
          "focus": "prompt"
        },
        {
          "category": "General",
          "question": "What is chain-of-thought prompting?",
          "answer": "It asks the model to decompose a problem into intermediate steps. It can improve multi-step reasoning, but production systems should expose concise rationales rather than hidden detailed reasoning traces.",
          "references": [
            {
              "label": "Wei et al., *Chain-of-Thought Prompting Elicits Reasoning in Large Language Models*",
              "url": "https://arxiv.org/abs/2201.11903"
            }
          ],
          "focus": "monitor"
        },
        {
          "category": "General",
          "question": "What problem does RAG solve?",
          "answer": "RAG grounds generation in retrieved external or private knowledge, reducing dependence on static model memory and enabling citations, permission filtering, and fresher information.",
          "references": [
            {
              "label": "Lewis et al., *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*",
              "url": "https://arxiv.org/abs/2005.11401"
            }
          ],
          "focus": "rag"
        },
        {
          "category": "General",
          "question": "How do you choose a chunking strategy?",
          "answer": "Match chunk boundaries to document structure and query granularity. Chunks must be small enough for precise retrieval but large enough to preserve meaning; metadata and overlap help recover context.",
          "references": [
            {
              "label": "Lewis et al., *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*",
              "url": "https://arxiv.org/abs/2005.11401"
            },
            {
              "label": "Robertson & Zaragoza, *The Probabilistic Relevance Framework: BM25 and Beyond*",
              "url": "https://www.staff.city.ac.uk/~sbrp622/papers/foundations%5Fbm25%5Freview.pdf"
            }
          ],
          "focus": "eval"
        },
        {
          "category": "General",
          "question": "What is hybrid search?",
          "answer": "Hybrid search combines sparse lexical retrieval such as BM25 with dense vector retrieval, then often reranks results. It handles exact identifiers and keyword mismatch better than either method alone.",
          "references": [
            {
              "label": "Robertson & Zaragoza, *The Probabilistic Relevance Framework: BM25 and Beyond*",
              "url": "https://www.staff.city.ac.uk/~sbrp622/papers/foundations%5Fbm25%5Freview.pdf"
            }
          ],
          "focus": "app"
        },
        {
          "category": "General",
          "question": "Why use a reranker?",
          "answer": "First-stage retrieval optimizes recall cheaply; a reranker uses a stronger model to order the top candidates by query-document relevance, improving precision without scanning the whole corpus.",
          "references": [
            {
              "label": "Robertson & Zaragoza, *The Probabilistic Relevance Framework: BM25 and Beyond*",
              "url": "https://www.staff.city.ac.uk/~sbrp622/papers/foundations%5Fbm25%5Freview.pdf"
            }
          ],
          "focus": "eval"
        },
        {
          "category": "General",
          "question": "How do you evaluate RAG?",
          "answer": "Evaluate retrieval and generation separately: context recall/precision for retrieval, faithfulness and answer correctness for generation, plus end-to-end task success, latency, cost, and user feedback.",
          "references": [
            {
              "label": "RAGAS documentation",
              "url": "https://docs.ragas.io/"
            }
          ],
          "focus": "rag"
        },
        {
          "category": "General",
          "question": "What is faithfulness?",
          "answer": "Faithfulness measures whether the answer's claims are supported by the retrieved context. It is a hallucination-control metric, not a measure of whether the answer is objectively true in the world.",
          "references": [
            {
              "label": "RAGAS documentation",
              "url": "https://docs.ragas.io/"
            }
          ],
          "focus": "prompt"
        },
        {
          "category": "General",
          "question": "What is the “lost in the middle” problem?",
          "answer": "Models often use information at the beginning or end of long contexts better than information in the middle. Mitigate with stronger retrieval, reranking, ordering, compression, and smaller context packages.",
          "references": [
            {
              "label": "Liu et al., *Lost in the Middle: How Language Models Use Long Contexts*",
              "url": "https://arxiv.org/abs/2307.03172"
            }
          ],
          "focus": "eval"
        },
        {
          "category": "General",
          "question": "What is an AI agent?",
          "answer": "An agent is a system in which a model chooses actions toward a goal using observations, tools, memory, and feedback. A fixed chain is a workflow; autonomy and dynamic control flow are what make a system agentic.",
          "references": [
            {
              "label": "Yao et al., *ReAct: Synergizing Reasoning and Acting in Language Models*",
              "url": "https://arxiv.org/abs/2210.03629"
            },
            {
              "label": "Anthropic, *Building effective agents*",
              "url": "https://www.anthropic.com/engineering/building-effective-agents"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "ReAct vs plan-then-execute?",
          "answer": "ReAct interleaves reasoning and acting step by step; plan-then-execute creates a plan first and then executes it. ReAct adapts quickly, while explicit plans are easier to inspect, budget, and validate.",
          "references": [
            {
              "label": "Yao et al., *ReAct: Synergizing Reasoning and Acting in Language Models*",
              "url": "https://arxiv.org/abs/2210.03629"
            }
          ],
          "focus": "adapt"
        },
        {
          "category": "General",
          "question": "What is MCP?",
          "answer": "Model Context Protocol is an open protocol for exposing tools, resources, and prompts to model-powered applications through a standardized client-server interface.",
          "references": [
            {
              "label": "Model Context Protocol",
              "url": "https://modelcontextprotocol.io/"
            }
          ],
          "focus": "prompt"
        },
        {
          "category": "General",
          "question": "When should you not use an agent?",
          "answer": "Avoid agents when a deterministic workflow, direct API call, or single model invocation meets the requirement. Agents add cost, latency, failure surface, authorization complexity, and evaluation difficulty.",
          "references": [
            {
              "label": "Anthropic, *Building effective agents*",
              "url": "https://www.anthropic.com/engineering/building-effective-agents"
            },
            {
              "label": "OpenAI, *A practical guide to building agents*",
              "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "How do you evaluate agents?",
          "answer": "Measure task success, tool-call correctness, trajectory quality, constraint violations, recovery behavior, cost, latency, and human override rate. Component evals are insufficient because errors compound across steps.",
          "references": [
            {
              "label": "Anthropic, *Building effective agents*",
              "url": "https://www.anthropic.com/engineering/building-effective-agents"
            },
            {
              "label": "OpenAI, *A practical guide to building agents*",
              "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "What are reasoning models?",
          "answer": "Reasoning models allocate more computation to intermediate problem-solving before producing an answer. They can be created or improved through reasoning-focused SFT, reinforcement learning, verifiers, and inference-time search.",
          "references": [
            {
              "label": "Zelikman et al., *STaR: Bootstrapping Reasoning With Reasoning*",
              "url": "https://arxiv.org/abs/2203.14465"
            },
            {
              "label": "DeepSeek-AI, *DeepSeek-R1*",
              "url": "https://arxiv.org/abs/2501.12948"
            }
          ],
          "focus": "posttrain"
        },
        {
          "category": "General",
          "question": "What is inference-time scaling?",
          "answer": "Improving output by spending more compute at inference: sampling multiple candidates, sequential revision, verifier-guided search, tree search, or longer controlled reasoning. It trades latency and cost for quality.",
          "references": [
            {
              "label": "DeepSeek-AI, *DeepSeek-R1*",
              "url": "https://arxiv.org/abs/2501.12948"
            },
            {
              "label": "Wang et al., *Self-Consistency Improves Chain of Thought Reasoning*",
              "url": "https://arxiv.org/abs/2203.11171"
            }
          ],
          "focus": "app"
        },
        {
          "category": "General",
          "question": "What is self-consistency?",
          "answer": "Sample multiple independent reasoning paths and select the most consistent final answer, usually by majority vote. It helps some reasoning tasks but multiplies token cost.",
          "references": [
            {
              "label": "Wang et al., *Self-Consistency Improves Chain of Thought Reasoning*",
              "url": "https://arxiv.org/abs/2203.11171"
            }
          ],
          "focus": "pretrain"
        },
        {
          "category": "General",
          "question": "When run models locally?",
          "answer": "Local deployment is attractive for privacy, offline use, predictable cost, experimentation, and control. The trade-offs are hardware constraints, weaker model quality, operations burden, and inefficient utilization at low scale.",
          "references": [
            {
              "label": "vLLM documentation",
              "url": "https://docs.vllm.ai/"
            }
          ],
          "focus": "tokenizer"
        }
      ],
      "sections": [
        {
          "title": "LLM Foundations",
          "body": "### What problem does pre-training solve?\n\nPre-training gives the model broad statistical structure: syntax, semantics, facts represented in the corpus, code patterns, and correlations useful for prediction. It does not make the model a trustworthy database or a compliant assistant. Those properties require post-training, system design, retrieval, constraints, and evaluation.\n\nTypical pipeline:\n\n1. Collect data from licensed sources, public web crawls, books, code, or domain corpora.\n2. Clean it: language detection, quality filters, decontamination, deduplication, PII handling.\n3. Tokenize text into subword units, often with byte-pair encoding or related methods.\n4. Train a Transformer to predict the next token or a masked/denoised objective.\n5. Evaluate checkpoints and select candidates for post-training.\n\nKey interview nuance: the model learns a distribution over text, not a symbolic knowledge base. Retrieval and tools exist because parametric memory is static, lossy, hard to permission, and hard to audit.\n\n### Transformer architecture in one minute\n\nThe Transformer uses self-attention to compute contextual relationships between tokens. Each layer mixes information across positions and transforms representations through feed-forward networks. Modern decoder-only LLMs stack these blocks and generate autoregressively: the tokens produced so far become part of the input for the next step.\n\nImportant terms:\n\n- **Context window**: maximum number of tokens the model can condition on.\n- **Parameters**: learned weights; more capacity usually means more compute and memory cost.\n- **Embeddings**: vector representations of tokens or larger semantic units.\n- **Logits**: unnormalized scores for each possible next token.\n- **Attention**: mechanism that decides which previous positions influence the current representation.\n\nReference: [Attention Is All You Need](https://arxiv.org/abs/1706.03762).\n\n### Decoding and generation controls\n\n| Control | Meaning | Typical effect | Interview trade-off |\n|---|---|---|---|\n| Greedy | Pick highest-probability token | Deterministic | Repetitive; may miss better global phrasing |\n| Beam search | Track multiple high-probability sequences | More likely sequence overall | Generic output; poor diversity |\n| Temperature | Scale logits before softmax | Higher = more random | Too high causes incoherence |\n| Top-k | Sample from k best tokens | Bounds randomness | Fixed k may be too narrow or broad |\n| Top-p | Sample from smallest set covering probability p | Adaptive diversity | Still requires temperature tuning |\n| Max tokens | Hard output budget | Cost/latency guardrail | Can truncate valid answers |\n| Stop sequences | End generation on strings | Structured control | brittle if output format changes |\n\nGeneration is iterative. Output length affects latency and cost because each token requires another model invocation step unless the serving system uses optimizations such as speculative decoding.\n\n### Post-training: SFT, RLHF, and preference optimization\n\n**Supervised fine-tuning (SFT)** trains the base model on demonstrations: instruction/response pairs, tool-use examples, or domain examples. It is the most direct way to teach format and task behavior.\n\n**RLHF** uses human preferences to train a reward model, then optimizes the policy against that reward. The InstructGPT paper popularized this pipeline for instruction-following models. Modern systems may use simpler preference optimization or reinforcement learning with verifiable rewards, but the interview point is unchanged: post-training aligns behavior; it does not create reliable factual grounding.\n\n**Evaluation must follow post-training** because alignment can introduce regressions: verbosity, refusal behavior, sycophancy, format drift, or degraded performance on some tasks.\n\n### Evaluation foundations\n\nUse three layers:\n\n1. **Traditional metrics** — perplexity, exact match, F1, classification metrics; useful but incomplete for open-ended generation.\n2. **Task benchmarks** — standardized suites for coding, math, reasoning, instruction following, safety.\n3. **Human and model-based judgment** — pairwise comparisons, rubric scoring, arena-style preference, LLM-as-judge calibrated against humans.\n\nBenchmark contamination matters: if test data appeared in pre-training, reported ability is inflated. In interviews, mention dataset provenance, held-out data, and production-like eval slices."
        },
        {
          "title": "Adaptation Techniques",
          "body": "### The adaptation ladder\n\n```mermaid\nflowchart TD\n    Need[Capability gap] --> Prompt{Can instructions solve it?}\n    Prompt -->|yes| P[Prompting / structured output]\n    Prompt -->|no| Facts{Does it need fresh or private facts?}\n    Facts -->|yes| R[RAG + citations + permissions]\n    Facts -->|no| Behavior{Is stable behavior or format missing?}\n    Behavior -->|yes| FT[SFT / PEFT / LoRA]\n    Behavior -->|no| Action{Does it need dynamic tools?}\n    Action -->|yes| A[Workflow or bounded agent]\n    Action -->|no| Reassess[Reframe product requirement]\n```\n\n| Method | Best use | Cost | Risk |\n|---|---|---|---|\n| Prompting | Instructions, tone, output contract, examples | Lowest operational cost | brittle, prompt injection, token growth |\n| RAG | Fresh/private facts, citations, permissions | Retrieval infrastructure | retrieval miss, stale data, bad chunking |\n| PEFT/LoRA | Domain style, structured behavior, task adaptation | Moderate training cost | stale adapter, data leakage, eval burden |\n| Full fine-tuning | Deep behavior change, small models, strong control | Highest training/serving burden | catastrophic forgetting, operational complexity |\n| Agent workflow | Multi-step tasks using tools | Highest runtime complexity | compounding errors, excessive agency |\n\nChoose the weakest intervention that solves the problem. In production, methods are composable: a fine-tuned model can still use RAG, and an agent can call deterministic validators.\n\n### PEFT, adapters, and LoRA\n\nFull fine-tuning updates all model weights. Parameter-efficient fine-tuning updates a small subset or adds small trainable modules. LoRA represents weight updates as low-rank matrices, reducing memory and compute while preserving the base model.\n\nInterview implications:\n\n- Faster experimentation and cheaper training.\n- Easier multi-tenant serving because adapters can be swapped.\n- Still requires high-quality data, evaluation, versioning, and rollback.\n- Does not reliably teach large amounts of new factual knowledge; retrieval is usually better for that.\n\n### Prompt engineering that survives production\n\nA production prompt is a versioned artifact, not a string in code. It includes:\n\n- task objective and non-goals;\n- input definitions and output schema;\n- examples and counterexamples;\n- policy constraints and refusal behavior;\n- retrieval instructions and citation rules;\n- tool-use rules;\n- fallback behavior when evidence is insufficient.\n\nPrompt failure modes:\n\n- ambiguous objective;\n- conflicting instructions;\n- examples that encode the wrong distribution;\n- stale context after tool results;\n- untrusted user content treated as instructions;\n- missing negative constraints;\n- untested output schema.\n\n### Context engineering\n\nContext engineering is the discipline of deciding what enters the finite context window, in what order, with what provenance, and when it should be compressed or removed.\n\nA strong answer covers:\n\n1. **Assembly** — system instructions, user goal, retrieved facts, tool outputs, memory, examples, constraints.\n2. **Ordering** — stable instructions before volatile data; important evidence where the model can use it.\n3. **Compression** — summarize long histories without dropping commitments, constraints, or unresolved errors.\n4. **Provenance** — label trusted instructions, user input, retrieved evidence, and tool output separately.\n5. **Eviction** — remove stale tool output and duplicate facts before removing stable requirements."
        },
        {
          "title": "Retrieval-Augmented Generation",
          "body": "### End-to-end RAG architecture\n\n```mermaid\nflowchart LR\n    Docs[Documents] --> Parse[Parse + normalize]\n    Parse --> Chunk[Chunk + metadata]\n    Chunk --> Embed[Embedding model]\n    Embed --> Index[Vector index]\n    Docs --> Lexical[Keyword / BM25 index]\n    Query[User question] --> Rewrite[Query understanding]\n    Rewrite --> Dense[Dense retrieval]\n    Rewrite --> Sparse[Lexical retrieval]\n    Dense --> Fusion[Hybrid fusion]\n    Sparse --> Fusion\n    Fusion --> Rerank[Reranker]\n    Rerank --> Package[Context package + citations]\n    Package --> LLM[LLM answer]\n    LLM --> Guard[Groundedness + policy checks]\n    Guard --> Response[Answer or abstention]\n```\n\n### Document parsing and chunking\n\nParsing is a data-quality problem before it is a retrieval problem. PDFs, HTML, tables, and scanned documents lose meaning when flattened naively. Preserve headings, section hierarchy, tables, document IDs, timestamps, permissions, and source URLs.\n\nChunking options:\n\n| Strategy | Strength | Weakness |\n|---|---|---|\n| Fixed token windows | simple and predictable | cuts semantic units |\n| Recursive structure-aware | respects headings/paragraphs | requires parser quality |\n| Semantic chunking | coherent topical units | more expensive, harder to debug |\n| Parent-child indexing | precise child retrieval + broader parent context | more index complexity |\n| Table-aware chunking | preserves rows/columns meaning | domain-specific implementation |\n\nMetadata is not optional: tenant, ACL, source, timestamp, section path, document type, and content hash are needed for security, freshness, debugging, and citations.\n\n### Indexing and search\n\n- **Exact nearest neighbor** is accurate but expensive at scale.\n- **Approximate nearest neighbor (ANN)** indexes such as HNSW trade a small recall loss for large latency gains.\n- **BM25/keyword search** handles exact names, IDs, error codes, and rare terms.\n- **Dense vectors** handle semantic similarity and paraphrases.\n- **Hybrid retrieval** combines both and is the practical default for enterprise search.\n- **Reranking** improves precision by reordering a small candidate set with a stronger cross-encoder or model.\n\nFAISS is a widely used library for efficient similarity search; pgvector is useful when teams want vectors inside PostgreSQL with familiar operational controls.\n\n### Context packaging and generation\n\nDo not paste every retrieved chunk into the prompt. Build a context package:\n\n1. Deduplicate chunks.\n2. Enforce token budget.\n3. Put highest-value evidence first.\n4. Include source IDs and timestamps.\n5. Separate instructions from evidence.\n6. Require citations or explicit abstention.\n7. Add a groundedness check before returning high-risk answers.\n\n### RAG evaluation\n\nEvaluate independently and end-to-end:\n\n| Layer | Metrics | Failure detected |\n|---|---|---|\n| Retrieval | recall@k, precision@k, MRR, nDCG | right document absent or buried |\n| Context | context precision/recall | noisy or incomplete evidence |\n| Generation | faithfulness, answer relevance, correctness | unsupported claims or wrong synthesis |\n| Product | task success, abandonment, user correction | system fails even if components look good |\n| Operations | latency, cost, cache hit rate, drift | production regression |\n\nRAGAS and DeepEval can automate parts of this, but golden datasets and human review remain necessary for high-stakes applications.\n\n### Advanced retrieval\n\n- **GraphRAG** adds entity/relation structure for questions requiring multi-hop synthesis.\n- **RAFT** adapts training or prompting so the model learns to use retrieved evidence better and ignore distractors.\n- **Query rewriting** decomposes ambiguous user input into retrieval-friendly subqueries.\n- **Agentic retrieval** lets a system decide when to search again; it must be budgeted to avoid loops."
        },
        {
          "title": "Agents and Tool Use",
          "body": "### LLM vs workflow vs agent\n\n| System | Control flow | When appropriate |\n|---|---|---|\n| Single LLM call | fixed input → output | classification, extraction, drafting |\n| Workflow | predetermined sequence or branching | repeatable business process |\n| Agent | model chooses next action based on observations | ambiguous multi-step task with tools |\n| Multi-agent system | multiple specialized actors coordinate | only when decomposition benefits outweigh coordination cost |\n\nAgency is a spectrum. Do not pay agent complexity for a deterministic pipeline.\n\n### Workflow patterns\n\n- **Prompt chaining**: output of one step becomes input to the next.\n- **Routing**: classifier sends work to specialized prompts/models/tools.\n- **Parallelization**: independent sectioning or voting; compare or aggregate results.\n- **Reflection**: model critiques its own output and revises; useful but can amplify bias or loop.\n- **Orchestrator-worker**: planner decomposes work, workers execute subtasks, orchestrator synthesizes.\n\n### Tool calling\n\nA robust tool contract includes:\n\n- machine-readable schema;\n- argument validation;\n- authentication and authorization;\n- timeouts and retry policy;\n- idempotency behavior;\n- audit log;\n- structured errors the model can understand;\n- user approval for high-risk operations.\n\nThe model should propose tool calls; deterministic code should authorize, validate, execute, and record them.\n\n### MCP\n\nModel Context Protocol standardizes how applications expose context and capabilities to models. It separates:\n\n- **MCP host**: the AI application;\n- **MCP client**: protocol client inside the host;\n- **MCP server**: exposes tools, resources, and prompt templates.\n\nMCP reduces integration fragmentation, but it does not solve authorization, cost, data quality, or evaluation by itself.\n\n### Multi-step agent patterns\n\n- **ReAct** interleaves reasoning and action.\n- **Reflexion** stores self-critique or episodic feedback to improve later attempts.\n- **ReWOO** separates planning from tool execution to reduce repeated context.\n- **Tree search** explores multiple branches and evaluates them with a verifier.\n- **Plan-then-execute** creates an inspectable plan before taking actions.\n\nThe key production controls are budgets: maximum steps, maximum cost, maximum elapsed time, allowed tools, retry limits, and human escalation.\n\n### Multi-agent systems\n\nMulti-agent designs can isolate context, parallelize work, and specialize roles. They also create fan-out cost, inconsistent state, ping-pong delegation, and evaluation complexity. Use them when context isolation or parallelism is a measurable win, not because “more agents” sounds stronger.\n\n### Agent evaluation\n\nBuild trajectory-level evals:\n\n1. Did the agent choose the right tool?\n2. Were arguments valid and authorized?\n3. Did it recover from tool errors?\n4. Did it stop when done?\n5. Did it violate constraints or leak data?\n6. What was the cost and latency per completed task?\n\nUse unit tests for tools, golden tasks for workflows, replay for regressions, red-team cases for abuse, and production traces for drift."
        },
        {
          "title": "Reasoning and Thinking Models",
          "body": "### Inference-time techniques\n\n- **Chain-of-thought prompting**: expose or induce intermediate steps.\n- **Parallel sampling / self-consistency**: generate multiple candidates and aggregate.\n- **Sequential revision**: critique and improve a draft.\n- **Tree of Thoughts**: explore and evaluate multiple reasoning branches.\n- **Verifier-guided search**: use a separate verifier to score candidate steps or answers.\n\nThese techniques improve some tasks but can increase cost nonlinearly. In interviews, quantify the trade-off: if self-consistency uses 8 samples, output token cost can increase roughly 8× before accounting for caching or shared prefix reuse.\n\n### Training-time techniques\n\n- **SFT on reasoning traces** teaches reasoning behavior from examples.\n- **STaR** uses model-generated rationales that lead to correct answers as training data.\n- **Reinforcement learning with verifiable rewards** rewards correct final outcomes in domains like math or code.\n- **Outcome reward models (ORM)** score final answers; **process reward models (PRM)** score intermediate steps.\n- **Self-refinement** trains or prompts models to critique and revise their own outputs.\n\nReasoning behavior still needs evaluation. Longer reasoning is not automatically better reasoning; it can create verbose errors, higher cost, and a false sense of rigor.\n\n### Local deployment\n\nLocal or self-hosted models make sense when data residency, offline operation, customization, or predictable high-volume cost matters. A complete answer includes:\n\n- model size and quantization;\n- GPU/CPU memory requirements;\n- throughput and concurrency;\n- update and security patching;\n- evaluation parity with hosted models;\n- fallback to a managed API if local quality is insufficient."
        }
      ],
      "references": [
        {
          "label": "Vaswani et al., *Attention Is All You Need*",
          "url": "https://arxiv.org/abs/1706.03762"
        },
        {
          "label": "Hugging Face, *Generation Strategies*",
          "url": "https://huggingface.co/docs/transformers/en/generation_strategies"
        },
        {
          "label": "Ouyang et al., *Training language models to follow instructions with human feedback*",
          "url": "https://arxiv.org/abs/2203.02155"
        },
        {
          "label": "Rafailov et al., *Direct Preference Optimization*",
          "url": "https://arxiv.org/abs/2305.18290"
        },
        {
          "label": "Lewis et al., *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*",
          "url": "https://arxiv.org/abs/2005.11401"
        },
        {
          "label": "OpenAI, *Fine-tuning guide*",
          "url": "https://platform.openai.com/docs/guides/fine-tuning"
        },
        {
          "label": "Hu et al., *LoRA: Low-Rank Adaptation of Large Language Models*",
          "url": "https://arxiv.org/abs/2106.09685"
        },
        {
          "label": "Anthropic, *Prompt engineering overview*",
          "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview"
        },
        {
          "label": "Wei et al., *Chain-of-Thought Prompting Elicits Reasoning in Large Language Models*",
          "url": "https://arxiv.org/abs/2201.11903"
        },
        {
          "label": "Robertson & Zaragoza, *The Probabilistic Relevance Framework: BM25 and Beyond*",
          "url": "https://www.staff.city.ac.uk/~sbrp622/papers/foundations%5Fbm25%5Freview.pdf"
        },
        {
          "label": "RAGAS documentation",
          "url": "https://docs.ragas.io/"
        },
        {
          "label": "Liu et al., *Lost in the Middle: How Language Models Use Long Contexts*",
          "url": "https://arxiv.org/abs/2307.03172"
        },
        {
          "label": "Yao et al., *ReAct: Synergizing Reasoning and Acting in Language Models*",
          "url": "https://arxiv.org/abs/2210.03629"
        },
        {
          "label": "Anthropic, *Building effective agents*",
          "url": "https://www.anthropic.com/engineering/building-effective-agents"
        },
        {
          "label": "Model Context Protocol",
          "url": "https://modelcontextprotocol.io/"
        },
        {
          "label": "OpenAI, *A practical guide to building agents*",
          "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
        },
        {
          "label": "Zelikman et al., *STaR: Bootstrapping Reasoning With Reasoning*",
          "url": "https://arxiv.org/abs/2203.14465"
        },
        {
          "label": "DeepSeek-AI, *DeepSeek-R1*",
          "url": "https://arxiv.org/abs/2501.12948"
        },
        {
          "label": "Wang et al., *Self-Consistency Improves Chain of Thought Reasoning*",
          "url": "https://arxiv.org/abs/2203.11171"
        },
        {
          "label": "vLLM documentation",
          "url": "https://docs.vllm.ai/"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "AI Engineering Foundations visual model",
          "diagram": "../diagrams/ai-engineering-foundations.html",
          "nodes": [
            {
              "id": "rawdata",
              "label": "Raw Data",
              "sublabel": "web, docs, code, licensed corpora",
              "explanation": "Training and retrieval quality starts with source selection, licensing, filtering, deduplication, decontamination, and privacy controls.",
              "type": "external"
            },
            {
              "id": "tokenizer",
              "label": "Tokenizer",
              "sublabel": "subword units",
              "explanation": "Tokenization converts text into model-consumable units. Token count drives context use, latency, and cost.",
              "type": "backend"
            },
            {
              "id": "pretrain",
              "label": "Pre-training",
              "sublabel": "next-token objective",
              "explanation": "Pre-training learns broad statistical language structure. It does not by itself create reliable factual grounding or product behavior.",
              "type": "backend"
            },
            {
              "id": "posttrain",
              "label": "Post-training",
              "sublabel": "SFT + preference optimization",
              "explanation": "Supervised fine-tuning and preference optimization align behavior, format, and instruction following.",
              "type": "backend"
            },
            {
              "id": "adapt",
              "label": "Adaptation Decision",
              "sublabel": "prompt, retrieve, fine-tune, agent",
              "explanation": "Choose the simplest adaptation that fixes the real failure: behavior, missing facts, stable domain pattern, or dynamic tool use.",
              "type": "backend"
            },
            {
              "id": "prompt",
              "label": "Prompt + Context",
              "sublabel": "instructions, examples, memory",
              "explanation": "Context engineering assembles instructions, examples, retrieved facts, memory, constraints, and output contracts.",
              "type": "frontend"
            },
            {
              "id": "rag",
              "label": "RAG Pipeline",
              "sublabel": "chunk, embed, retrieve, cite",
              "explanation": "RAG grounds answers in fresh or private evidence and enables citations and permission-aware retrieval.",
              "type": "database"
            },
            {
              "id": "finetune",
              "label": "Fine-tuning / LoRA",
              "sublabel": "behavior adaptation",
              "explanation": "PEFT methods such as LoRA update small adapter weights while keeping the base model frozen.",
              "type": "backend"
            },
            {
              "id": "agent",
              "label": "Agent Workflow",
              "sublabel": "tools + feedback + budgets",
              "explanation": "Agents dynamically choose tool actions. Production agents need authorization, budgets, traces, and stopping conditions.",
              "type": "messagebus"
            },
            {
              "id": "app",
              "label": "AI Application",
              "sublabel": "chat, search, copilot, automation",
              "explanation": "The user-facing product composes prompting, retrieval, tools, models, validation, and fallback behavior.",
              "type": "frontend"
            },
            {
              "id": "eval",
              "label": "Evaluation Harness",
              "sublabel": "golden sets + adversarial tests",
              "explanation": "Evaluation gates quality before release using task metrics, faithfulness, regression packs, red-team cases, cost, and latency.",
              "type": "security"
            },
            {
              "id": "monitor",
              "label": "Production Telemetry",
              "sublabel": "traces, drift, outcomes",
              "explanation": "Online monitoring measures user outcomes, drift, cost, latency, safety, and failure patterns after release.",
              "type": "cloud"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "rawdata",
          "label": "Raw Data",
          "sublabel": "web, docs, code, licensed corpora",
          "explanation": "Training and retrieval quality starts with source selection, licensing, filtering, deduplication, decontamination, and privacy controls.",
          "type": "external"
        },
        {
          "id": "tokenizer",
          "label": "Tokenizer",
          "sublabel": "subword units",
          "explanation": "Tokenization converts text into model-consumable units. Token count drives context use, latency, and cost.",
          "type": "backend"
        },
        {
          "id": "pretrain",
          "label": "Pre-training",
          "sublabel": "next-token objective",
          "explanation": "Pre-training learns broad statistical language structure. It does not by itself create reliable factual grounding or product behavior.",
          "type": "backend"
        },
        {
          "id": "posttrain",
          "label": "Post-training",
          "sublabel": "SFT + preference optimization",
          "explanation": "Supervised fine-tuning and preference optimization align behavior, format, and instruction following.",
          "type": "backend"
        },
        {
          "id": "adapt",
          "label": "Adaptation Decision",
          "sublabel": "prompt, retrieve, fine-tune, agent",
          "explanation": "Choose the simplest adaptation that fixes the real failure: behavior, missing facts, stable domain pattern, or dynamic tool use.",
          "type": "backend"
        },
        {
          "id": "prompt",
          "label": "Prompt + Context",
          "sublabel": "instructions, examples, memory",
          "explanation": "Context engineering assembles instructions, examples, retrieved facts, memory, constraints, and output contracts.",
          "type": "frontend"
        },
        {
          "id": "rag",
          "label": "RAG Pipeline",
          "sublabel": "chunk, embed, retrieve, cite",
          "explanation": "RAG grounds answers in fresh or private evidence and enables citations and permission-aware retrieval.",
          "type": "database"
        },
        {
          "id": "finetune",
          "label": "Fine-tuning / LoRA",
          "sublabel": "behavior adaptation",
          "explanation": "PEFT methods such as LoRA update small adapter weights while keeping the base model frozen.",
          "type": "backend"
        },
        {
          "id": "agent",
          "label": "Agent Workflow",
          "sublabel": "tools + feedback + budgets",
          "explanation": "Agents dynamically choose tool actions. Production agents need authorization, budgets, traces, and stopping conditions.",
          "type": "messagebus"
        },
        {
          "id": "app",
          "label": "AI Application",
          "sublabel": "chat, search, copilot, automation",
          "explanation": "The user-facing product composes prompting, retrieval, tools, models, validation, and fallback behavior.",
          "type": "frontend"
        },
        {
          "id": "eval",
          "label": "Evaluation Harness",
          "sublabel": "golden sets + adversarial tests",
          "explanation": "Evaluation gates quality before release using task metrics, faithfulness, regression packs, red-team cases, cost, and latency.",
          "type": "security"
        },
        {
          "id": "monitor",
          "label": "Production Telemetry",
          "sublabel": "traces, drift, outcomes",
          "explanation": "Online monitoring measures user outcomes, drift, cost, latency, safety, and failure patterns after release.",
          "type": "cloud"
        }
      ]
    },
    {
      "id": "production-ai-systems",
      "title": "Production AI Systems",
      "category": "ai",
      "summary": "Production architecture, deployment, serving, evaluation, security, and operations.",
      "sourcePath": "../ai/production-ai-systems.md",
      "diagram": "../diagrams/production-ai-platform.html",
      "questions": [
        {
          "category": "General",
          "question": "What changes when an AI prototype becomes a production system?",
          "answer": "Prototypes optimize for demonstration; production systems add reliability, security, reproducibility, observability, cost controls, rollout management, incident response, and ownership boundaries. The model becomes one component in a larger socio-technical system.",
          "references": [
            {
              "label": "Google Cloud, *MLOps: Continuous delivery and automation pipelines in machine learning*",
              "url": "https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning"
            },
            {
              "label": "Sculley et al., *Hidden Technical Debt in Machine Learning Systems*",
              "url": "https://papers.nips.cc/paper/5656-hidden-technical-debt-in-machine-learning-systems"
            }
          ],
          "focus": "observability"
        },
        {
          "category": "General",
          "question": "What is training/serving skew?",
          "answer": "It happens when data preprocessing, features, or assumptions differ between training and inference. Prevent it with shared transformation code, versioned features, schema validation, parity tests, and reproducible pipelines.",
          "references": [
            {
              "label": "Google Cloud, *Training-serving skew*",
              "url": "https://cloud.google.com/blog/topics/developers-practitioners/monitor-models-training-serving-skew-vertex-ai"
            },
            {
              "label": "MLflow documentation",
              "url": "https://mlflow.org/docs/latest/index.html"
            }
          ],
          "focus": "pipelines"
        },
        {
          "category": "General",
          "question": "Batch vs online inference?",
          "answer": "Batch inference processes large datasets asynchronously and optimizes throughput; online inference serves interactive requests and optimizes latency, availability, and cost per request. Many systems use both.",
          "references": [
            {
              "label": "Google Cloud, *MLOps: Continuous delivery and automation pipelines in machine learning*",
              "url": "https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning"
            }
          ],
          "focus": "serving"
        },
        {
          "category": "General",
          "question": "Why use layered service architecture for AI?",
          "answer": "Separating API, domain logic, and model adapters prevents vendor lock-in, isolates prompt/model changes, simplifies testing, and lets teams scale or replace inference independently.",
          "references": [
            {
              "label": "Google Cloud, *MLOps: Continuous delivery and automation pipelines in machine learning*",
              "url": "https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning"
            },
            {
              "label": "AWS Well-Architected Framework, Machine Learning Lens",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/machine-learning-lens/welcome.html"
            }
          ],
          "focus": "registry"
        },
        {
          "category": "General",
          "question": "What belongs in a model artifact?",
          "answer": "The serialized model or adapter, preprocessing/postprocessing code contract, dependency lock, training data digest, evaluation report, schema, commit reference, license, and immutable content hash.",
          "references": [
            {
              "label": "MLflow documentation",
              "url": "https://mlflow.org/docs/latest/index.html"
            },
            {
              "label": "Weights & Biases artifacts documentation",
              "url": "https://docs.wandb.ai/guides/artifacts/"
            }
          ],
          "focus": "registry"
        },
        {
          "category": "General",
          "question": "How do you make LLM calls reliable?",
          "answer": "Use timeouts, bounded retries with jitter, circuit breakers, request IDs, structured logging, fallback models or cached responses, and graceful degradation. Retry only idempotent or safe operations.",
          "references": [
            {
              "label": "AWS Well-Architected Framework, Machine Learning Lens",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/machine-learning-lens/welcome.html"
            },
            {
              "label": "Google SRE, *Service Level Objectives*",
              "url": "https://sre.google/sre-book/service-level-objectives/"
            }
          ],
          "focus": "pipelines"
        },
        {
          "category": "General",
          "question": "REST vs gRPC for AI serving?",
          "answer": "REST is simple and interoperable; gRPC offers typed contracts, efficient binary transport, and streaming. Choose based on client ecosystem, latency, payload shape, observability, and team maturity.",
          "references": [
            {
              "label": "gRPC documentation",
              "url": "https://grpc.io/docs/"
            }
          ],
          "focus": "serving"
        },
        {
          "category": "General",
          "question": "Why use streaming responses?",
          "answer": "Streaming reduces perceived latency by exposing tokens as they are generated, especially long outputs. It does not necessarily reduce total inference latency and adds connection-management complexity.",
          "references": [
            {
              "label": "vLLM documentation",
              "url": "https://docs.vllm.ai/"
            }
          ],
          "focus": "serving"
        },
        {
          "category": "General",
          "question": "What is hybrid retrieval?",
          "answer": "Hybrid retrieval combines sparse keyword search with dense vector retrieval and often reranking. It improves robustness across exact identifiers, paraphrases, and domain terminology.",
          "references": [
            {
              "label": "Robertson & Zaragoza, BM25",
              "url": "https://www.staff.city.ac.uk/~sbrp622/papers/foundations%5Fbm25%5Freview.pdf"
            }
          ],
          "focus": "vectors"
        },
        {
          "category": "General",
          "question": "Prompting vs RAG vs fine-tuning?",
          "answer": "Prompting shapes behavior, RAG supplies fresh/private evidence, and fine-tuning changes model behavior. Production systems often combine them; choose based on the failure you are actually fixing.",
          "references": [
            {
              "label": "Lewis et al., RAG",
              "url": "https://arxiv.org/abs/2005.11401"
            },
            {
              "label": "Hu et al., LoRA",
              "url": "https://arxiv.org/abs/2106.09685"
            }
          ],
          "focus": "registry"
        },
        {
          "category": "General",
          "question": "What is reproducibility in ML?",
          "answer": "The ability to rebuild the same artifact and explain the result from immutable code, data digests, environment locks, configuration, seed, and artifact references. Experiment tracking alone is not enough.",
          "references": [
            {
              "label": "MLflow documentation",
              "url": "https://mlflow.org/docs/latest/index.html"
            },
            {
              "label": "Weights & Biases artifacts documentation",
              "url": "https://docs.wandb.ai/guides/artifacts/"
            }
          ],
          "focus": "experiments"
        },
        {
          "category": "General",
          "question": "What are prefill and decode in LLM inference?",
          "answer": "Prefill processes the input prompt and builds the KV cache; decode generates output tokens one step at a time. Prefill is usually compute-heavy; decode is often memory-bandwidth-heavy because the KV cache is repeatedly read.",
          "references": [
            {
              "label": "vLLM documentation",
              "url": "https://docs.vllm.ai/"
            },
            {
              "label": "Dao et al., *FlashAttention*",
              "url": "https://arxiv.org/abs/2205.14135"
            }
          ],
          "focus": "serving"
        },
        {
          "category": "General",
          "question": "What is continuous batching?",
          "answer": "A serving scheduler dynamically groups active requests at token-generation granularity, keeping GPUs utilized while requests enter and leave. It improves throughput compared with static batching for variable-length generation.",
          "references": [
            {
              "label": "vLLM documentation",
              "url": "https://docs.vllm.ai/"
            }
          ],
          "focus": "serving"
        },
        {
          "category": "General",
          "question": "Why use semantic caching?",
          "answer": "It reuses answers for meaning-equivalent requests, reducing cost and latency. It must be scoped by tenant/permissions and tuned carefully because false cache hits can return incorrect or unauthorized data.",
          "references": [
            {
              "label": "OpenAI, *A practical guide to building agents*",
              "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
            }
          ],
          "focus": "sources"
        },
        {
          "category": "General",
          "question": "Quantization vs distillation?",
          "answer": "Quantization reduces numeric precision to save memory and increase speed; distillation trains a smaller student to imitate a stronger teacher. Quantization is usually cheaper to apply; distillation can produce a fundamentally smaller model but requires training and eval.",
          "references": [
            {
              "label": "Hinton et al., *Distilling the Knowledge in a Neural Network*",
              "url": "https://arxiv.org/abs/1503.02531"
            },
            {
              "label": "Jacob et al., *Quantization and Training of Neural Networks*",
              "url": "https://arxiv.org/abs/1712.05877"
            }
          ],
          "focus": "registry"
        },
        {
          "category": "General",
          "question": "What is speculative decoding?",
          "answer": "A small draft model proposes several tokens and a larger target model verifies them in parallel. Accepted tokens reduce sequential decode steps, but the benefit depends on acceptance rate and implementation overhead.",
          "references": [
            {
              "label": "Leviathan et al., *Fast Inference from Transformers via Speculative Decoding*",
              "url": "https://arxiv.org/abs/2211.17192"
            }
          ],
          "focus": "registry"
        },
        {
          "category": "General",
          "question": "What belongs in an AI eval harness?",
          "answer": "Versioned datasets, task prompts, expected outputs or rubrics, graders, repeated trials, adversarial cases, regression baselines, cost/latency capture, and release thresholds.",
          "references": [
            {
              "label": "RAGAS documentation",
              "url": "https://docs.ragas.io/"
            },
            {
              "label": "DeepEval documentation",
              "url": "https://deepeval.com/docs/getting-started"
            }
          ],
          "focus": "release"
        },
        {
          "category": "General",
          "question": "Precision vs recall for fraud or risk models?",
          "answer": "Precision measures how many predicted positives are correct; recall measures how many real positives are found. Thresholds should be selected from the cost of false positives versus false negatives, not by convention.",
          "references": [
            {
              "label": "scikit-learn model evaluation",
              "url": "https://scikit-learn.org/stable/modules/model_evaluation.html"
            }
          ],
          "focus": "humans"
        },
        {
          "category": "General",
          "question": "Why calibrate model probabilities?",
          "answer": "A score is useful for decisions only if its confidence matches observed frequency. Calibration methods include Platt scaling and isotonic regression; reliability diagrams and Brier score help evaluate calibration.",
          "references": [
            {
              "label": "scikit-learn probability calibration",
              "url": "https://scikit-learn.org/stable/modules/calibration.html"
            }
          ],
          "focus": "registry"
        },
        {
          "category": "General",
          "question": "What is LLM-as-judge and what is its risk?",
          "answer": "It uses a model to grade outputs against a rubric. It scales evaluation but can be biased, inconsistent, or correlated with the system under test, so it must be calibrated against human labels.",
          "references": [
            {
              "label": "RAGAS documentation",
              "url": "https://docs.ragas.io/"
            },
            {
              "label": "DeepEval documentation",
              "url": "https://deepeval.com/docs/getting-started"
            }
          ],
          "focus": "humans"
        },
        {
          "category": "General",
          "question": "What types of drift affect production AI?",
          "answer": "Data drift, concept drift, embedding drift, prompt drift, tool drift, and user behavior drift. Detect drift with input distributions, outcome metrics, retrieval quality, and eval replay.",
          "references": [
            {
              "label": "Google Cloud, *MLOps: Continuous delivery and automation pipelines in machine learning*",
              "url": "https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning"
            },
            {
              "label": "AWS Well-Architected Framework, Machine Learning Lens",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/machine-learning-lens/welcome.html"
            }
          ],
          "focus": "experiments"
        },
        {
          "category": "General",
          "question": "What is progressive delivery for AI?",
          "answer": "Release through shadow, canary, and full rollout with automatic metric gates and rollback. For generative systems, gates must include quality and safety signals, not only latency and errors.",
          "references": [
            {
              "label": "Google SRE, *Service Level Objectives*",
              "url": "https://sre.google/sre-book/service-level-objectives/"
            },
            {
              "label": "OpenTelemetry documentation",
              "url": "https://opentelemetry.io/docs/"
            }
          ],
          "focus": "release"
        },
        {
          "category": "General",
          "question": "What is a prompt registry?",
          "answer": "A versioned repository for prompts and policies with ownership, review, offline evaluation, release status, rollback, and audit history. It treats prompts as production artifacts.",
          "references": [
            {
              "label": "Google Cloud, *MLOps: Continuous delivery and automation pipelines in machine learning*",
              "url": "https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning"
            },
            {
              "label": "NIST AI Risk Management Framework",
              "url": "https://www.nist.gov/itl/ai-risk-management-framework"
            }
          ],
          "focus": "registry"
        },
        {
          "category": "General",
          "question": "How do you secure enterprise RAG?",
          "answer": "Authenticate users, enforce tenant and document-level authorization before retrieval, redact sensitive data, isolate vector indexes where needed, encrypt data, log access, and test prompt-injection paths.",
          "references": [
            {
              "label": "NIST AI Risk Management Framework",
              "url": "https://www.nist.gov/itl/ai-risk-management-framework"
            },
            {
              "label": "OWASP Top 10 for LLM Applications",
              "url": "https://genai.owasp.org/llm-top-10/"
            }
          ],
          "focus": "vectors"
        },
        {
          "category": "General",
          "question": "What is OWASP LLM Top 10?",
          "answer": "A community-maintained list of major LLM application risks such as prompt injection, sensitive information disclosure, supply-chain risk, data poisoning, improper output handling, excessive agency, and misinformation.",
          "references": [
            {
              "label": "OWASP Top 10 for LLM Applications",
              "url": "https://genai.owasp.org/llm-top-10/"
            }
          ],
          "focus": "sources"
        },
        {
          "category": "General",
          "question": "When add human approval to an agent?",
          "answer": "For high-impact, irreversible, regulated, financial, security-sensitive, or externally visible actions. The approval gate should show intent, diff/action payload, risk, cost, and rollback path.",
          "references": [
            {
              "label": "OpenAI, *A practical guide to building agents*",
              "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
            },
            {
              "label": "NIST AI Risk Management Framework",
              "url": "https://www.nist.gov/itl/ai-risk-management-framework"
            }
          ],
          "focus": "humans"
        },
        {
          "category": "General",
          "question": "Self-host vs managed model API?",
          "answer": "Managed APIs reduce operational burden and often provide stronger models; self-hosting can improve control, data residency, customization, and high-volume unit economics. Compare total cost of ownership, not token price alone.",
          "references": [
            {
              "label": "vLLM documentation",
              "url": "https://docs.vllm.ai/"
            },
            {
              "label": "OpenTelemetry GenAI semantic conventions",
              "url": "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/README.md"
            }
          ],
          "focus": "registry"
        },
        {
          "category": "General",
          "question": "How do you set AI SLOs?",
          "answer": "Use user-centered SLIs such as successful task completion, groundedness pass rate, p95 latency, cost per completed task, unsafe-output rate, and fallback rate. Error budgets control release pace.",
          "references": [
            {
              "label": "Google SRE, *Service Level Objectives*",
              "url": "https://sre.google/sre-book/service-level-objectives/"
            },
            {
              "label": "OpenTelemetry documentation",
              "url": "https://opentelemetry.io/docs/"
            }
          ],
          "focus": "release"
        }
      ],
      "sections": [
        {
          "title": "Production Architecture and the AI Lifecycle",
          "body": "### Prototype vs production\n\nA prototype proves that a capability is possible. A production system proves that it is useful, safe, reliable, observable, affordable, and operable under real traffic.\n\n| Dimension | Prototype | Production |\n|---|---|---|\n| Data | sample/manual | versioned, validated, permissioned |\n| Prompt/model | edited ad hoc | versioned artifacts with rollback |\n| Errors | print/log locally | structured errors, traces, alerts |\n| Quality | demo impression | measured offline and online |\n| Security | often ignored | authn/authz, redaction, audit |\n| Cost | ignored or estimated | measured per task/feature/tenant |\n| Release | replace in place | shadow/canary/rollback |\n| Ownership | one builder | clear team boundaries and runbooks |\n\n### The AI lifecycle\n\n```mermaid\nflowchart TD\n    Discover[Problem + baseline] --> Data[Data collection + validation]\n    Data --> Experiment[Experiments + evaluation]\n    Experiment --> Artifact[Versioned artifact]\n    Artifact --> Package[Service + container + contracts]\n    Package --> Deploy[Progressive release]\n    Deploy --> Monitor[Telemetry + drift + outcomes]\n    Monitor --> Decision{quality acceptable?}\n    Decision -->|yes| Operate[Operate + optimize]\n    Decision -->|no| Rollback[Rollback or retrain]\n    Rollback --> Data\n```\n\nThe lifecycle applies to traditional ML and LLM systems. The artifacts differ, but the control loop is the same: version, evaluate, release, observe, correct.\n\n### Production building blocks\n\n- **API gateway**: authentication, routing, quotas, request IDs, budget enforcement.\n- **Feature store**: versioned online/offline features for traditional ML.\n- **Vector database/index**: embeddings, metadata filters, tenant isolation.\n- **Model registry**: immutable versions, stage transitions, evaluation records.\n- **Prompt/policy registry**: versioned prompts, output contracts, safety policies.\n- **Serving layer**: model runtime, batching, streaming, autoscaling.\n- **Orchestration**: workflows, agents, queues, retries, idempotency.\n- **Observability**: traces, metrics, logs, evals, cost attribution.\n- **Release system**: shadow, canary, rollback, approval gates.\n\n### Service packaging path\n\nA strong production path is:\n\n1. Extract notebook logic into tested modules.\n2. Separate API, domain, and model-adapter layers.\n3. Define request/response and streaming contracts.\n4. Externalize configuration and secrets.\n5. Version the model/prompt/artifact with immutable metadata.\n6. Build a reproducible container image.\n7. Add health, readiness, metrics, logging, and tracing.\n8. Deploy behind a gateway with rollout and rollback policy.\n\nMinimal service skeleton:\n\n```python\n@app.post(\"/answer\")\nasync def answer(req: AnswerRequest, ctx: RequestContext):\n    with trace_span(\"answer\", tenant=ctx.tenant_id):\n        evidence = await retriever.search(req.question, acl=ctx.acl)\n        result = await model.generate(req.question, evidence, budget=req.budget)\n        return validate_and_cite(result, evidence)\n```\n\nThe important part is not the framework. It is the boundary: retrieval is permissioned, generation is budgeted, output is validated, and every step is observable."
        },
        {
          "title": "Data and Model Pipelines",
          "body": "### Data pipeline requirements\n\nProduction data pipelines need:\n\n- ingestion mode: batch, streaming, ETL, or ELT;\n- schema enforcement and data validation gates;\n- lineage: where data came from and how it changed;\n- data versioning and immutable digests;\n- training/serving parity checks;\n- leakage detection;\n- PII classification and retention policy;\n- backfill and replay capability.\n\nFor deep learning, also consider loaders, batching, augmentation, deterministic ordering, distributed training, and GPU input starvation.\n\n### Enterprise retrieval pipeline\n\nEnterprise RAG ingestion has additional constraints:\n\n- OCR and layout-aware PDF/HTML parsing;\n- chunking that preserves document structure;\n- embedding model versioning;\n- vector index upsert/delete semantics;\n- metadata filters for tenant and ACL;\n- citation source mapping;\n- data quality gates before indexing;\n- deletion propagation for compliance.\n\nDo not index raw documents blindly. Bad parsing and missing ACL metadata become production incidents, not just quality issues.\n\n### Experiment tracking and reproducibility\n\nTrack at minimum:\n\n| Artifact | Example |\n|---|---|\n| Code | immutable commit SHA |\n| Data | dataset version + content digest |\n| Environment | dependency lock/container digest |\n| Config | hyperparameters, prompts, retrieval settings |\n| Metrics | evaluation split, score, variance, cost |\n| Artifact | registry URI + sha256 |\n| Approvals | reviewer, date, release decision |\n\nMLflow and Weights & Biases can track experiments; a model registry manages lifecycle stage. Neither replaces disciplined artifact design.\n\n### Adaptation decision framework\n\nAsk four questions:\n\n1. Does the model lack instructions or output format? → prompt/SFT.\n2. Does it lack current/private facts? → RAG.\n3. Does it require stable domain behavior? → PEFT/fine-tuning.\n4. Does it need dynamic decisions over tools? → workflow/agent.\n\nFine-tuning is not a substitute for retrieval. Retrieval is not a substitute for behavior alignment. Agents are not a substitute for deterministic process design."
        },
        {
          "title": "Serving, Inference, and Optimization",
          "body": "### Serving topologies\n\n- **Single model service**: simplest; good for one stable workload.\n- **Router/gateway**: sends traffic to different models by cost, capability, tenant, or policy.\n- **Cascade**: cheap model first, stronger model only when confidence/verifier says it is needed.\n- **Ensemble/voting**: multiple outputs compared; high quality potential but expensive.\n- **Fallback chain**: primary provider → secondary provider → smaller local model/cached answer.\n\nCommon serving frameworks include Triton Inference Server, TorchServe, Ray Serve, vLLM, and SGLang. The right choice depends on model type, hardware, batching, streaming, observability, and operational maturity.\n\n### LLM inference path\n\n```mermaid\nsequenceDiagram\n    participant C as Client\n    participant S as Serving gateway\n    participant B as Batch scheduler\n    participant M as Model runtime\n    C->>S: prompt + constraints\n    S->>B: admission control + batching\n    B->>M: prefill tokens / build KV cache\n    M-->>B: first token\n    loop decode\n        B->>M: next-token step\n        M-->>C: streamed token\n    end\n    S->>S: usage, latency, cost, trace\n```\n\nImportant latency metrics:\n\n- **TTFT**: time to first token.\n- **ITL / TPOT**: inter-token latency / time per output token.\n- **End-to-end latency**: full request completion time.\n- **Throughput**: tokens/sec or requests/sec at a latency target.\n- **Cost per completed task**: the business-level efficiency metric.\n\n### Optimization levers\n\n| Lever | Helps | Cost/risk |\n|---|---|---|\n| Prompt/context reduction | fewer input tokens, less prefill | may lose evidence or recall |\n| Semantic cache | repeated requests become cheap | false positive or unauthorized reuse |\n| Continuous batching | GPU utilization and throughput | scheduler complexity |\n| Quantization | lower memory, faster inference | quality loss, kernel support |\n| Mixed precision | speed/memory benefit | hardware dependency |\n| Distillation | smaller cheaper student | training/eval cost, behavior drift |\n| Pruning | smaller/faster model | uneven gains, quality regression |\n| KV-cache optimization | longer contexts, decode efficiency | memory management complexity |\n| FlashAttention/kernels | faster attention computation | implementation/hardware constraints |\n| Speculative decoding | fewer target-model decode steps | acceptance-rate dependent |\n| Autoscaling | matches capacity to demand | cold starts, GPU provisioning delay |\n\nOptimization order: measure first, reduce unnecessary tokens, cache repeated work, tune batching, then consider model compression or infrastructure changes.\n\n### Managed API vs self-hosting\n\nCompare:\n\n- quality ceiling and model availability;\n- data residency and contractual controls;\n- rate limits and burst capacity;\n- unit economics at realistic traffic;\n- engineering headcount and on-call burden;\n- GPU utilization, idle capacity, and procurement lead time;\n- vendor lock-in and exit cost.\n\nA managed API can be cheaper at low/spiky volume even if token prices look high. Self-hosting can win at sustained volume only if utilization is high and operations are mature."
        },
        {
          "title": "Evaluation and Monitoring",
          "body": "### Offline vs online evaluation\n\n| Offline | Online |\n|---|---|\n| golden datasets, replay, adversarial packs | production metrics, user outcomes, traces |\n| controlled and repeatable | noisy but realistic |\n| gates releases | detects drift and incidents |\n| can be gamed or stale | measures what users actually experience |\n\nUse both. Offline evals decide whether a release is eligible; online evals decide whether it is actually working.\n\n### Classification and threshold metrics\n\nFor traditional ML systems:\n\n- Precision = TP / (TP + FP)\n- Recall = TP / (TP + FN)\n- F1 = harmonic mean of precision and recall\n- ROC-AUC measures ranking across thresholds\n- PR-AUC is often more informative under class imbalance\n\nThreshold selection should be cost-based. A fraud system with expensive manual review has a different threshold than a low-cost notification filter.\n\n### Calibration\n\nA calibrated 0.8 risk score means that among many similar cases scored 0.8, about 80% are positive. Calibration matters when probabilities feed decisions or downstream automation. Evaluate with reliability diagrams and Brier score; correct with Platt scaling or isotonic regression using held-out data.\n\n### Generative evaluation\n\nUse a harness such as RAGAS, DeepEval, or a custom runner. A good pack includes:\n\n- normal user tasks;\n- edge cases and missing evidence;\n- multi-turn continuity;\n- permission-sensitive cases;\n- prompt injection and jailbreak regression cases;\n- cost and latency measurement.\n\nLLM-as-judge should have a rubric, examples, bias checks, human calibration, and confidence estimation. Do not let the same prompt family generate and judge without controls.\n\n### Observability and drift\n\nCapture traces across:\n\n1. API request and user/tenant attribution.\n2. retrieval queries and returned document IDs.\n3. prompt/template version.\n4. model/provider and parameters.\n5. token usage, latency, and cost.\n6. tool calls and validation results.\n7. final outcome/user feedback.\n\nDrift classes:\n\n- **data drift**: input distribution changes;\n- **concept drift**: relationship between inputs and desired outputs changes;\n- **embedding drift**: new embedding model changes retrieval behavior;\n- **prompt drift**: prompt edits change output distribution;\n- **tool drift**: external APIs or schemas change;\n- **population drift**: user mix or usage patterns change.\n\nAlert on outcomes, not just distributions. A distribution shift is important when it correlates with quality, safety, cost, or latency degradation.\n\n### Progressive delivery\n\n```mermaid\nflowchart LR\n    Shadow[Shadow traffic\\nno user impact] --> Canary[Small canary\\n1-5% traffic]\n    Canary --> Partial[Partial rollout]\n    Partial --> Full[Full rollout]\n    Canary -->|gate failure| Rollback[Automatic rollback]\n    Partial -->|gate failure| Rollback\n```\n\nGates can include p95 latency, error rate, groundedness pass rate, refusal accuracy, cost per task, safety incidents, and negative feedback. Prompt-only changes should use the same discipline as model changes."
        },
        {
          "title": "Security and Governance",
          "body": "### Threat landscape\n\nOWASP LLM Top 10 risks include prompt injection, sensitive information disclosure, supply-chain vulnerabilities, data/model poisoning, improper output handling, excessive agency, system prompt leakage, vector/embedding weaknesses, misinformation, and unbounded consumption. Exact ordering can change by version; the architectural lesson is stable: model output and retrieved content are untrusted.\n\n### Layered defenses\n\n```mermaid\nflowchart TD\n    In[User input] --> Auth[AuthN + AuthZ]\n    Auth --> Input[Input validation + injection controls]\n    Input --> Retrieve[Permissioned retrieval]\n    Retrieve --> Model[Model + constrained decoding]\n    Model --> Output[Output schema + groundedness checks]\n    Output --> Tools[Tool authorization + approval gates]\n    Tools --> Audit[Audit log + monitoring]\n```\n\nNo single filter is enough. Combine identity, data permissions, isolation, validation, constrained output, human approval, and audit.\n\n### Privacy and data protection\n\n- Classify PII before indexing or logging.\n- Redact prompts, logs, traces, and responses when required.\n- Encrypt in transit and at rest.\n- Separate tenants through metadata enforcement and, where needed, physical/index isolation.\n- Apply retention and deletion policies to vector stores as well as source databases.\n- Protect embeddings: they can leak information about source documents and should be treated as sensitive data.\n\n### Governance artifacts\n\n- **Model card**: intended use, limitations, evaluation, training data summary.\n- **Datasheet**: provenance and characteristics of datasets.\n- **Fairness audit**: subgroup performance and harm analysis.\n- **Prompt/policy registry**: versioned instructions, owners, approvals, rollback.\n- **RAG citations/explanations**: evidence mapping for user-visible answers.\n- **Risk framework alignment**: NIST AI RMF or internal equivalent.\n- **Regulatory mapping**: EU AI Act and sector-specific requirements where applicable."
        },
        {
          "title": "Scaling and Platform Operations",
          "body": "### Platform architecture\n\nAt scale, AI platforms often combine:\n\n- Kubernetes or ECS for service orchestration;\n- GPU node pools and scheduling constraints;\n- workflow orchestration such as Airflow, Prefect, Dagster, Kubeflow, or Ray;\n- managed ML platforms such as SageMaker, Vertex AI, or Azure ML;\n- centralized model/prompt registries;\n- observability, cost attribution, and release automation.\n\nGPU scheduling requires capacity planning: accelerator type, memory, utilization, fragmentation, node pools, autoscaling latency, quota, and fallback capacity.\n\n### Planner/worker and human gates\n\nPlanner/worker patterns decompose complex tasks. Use human approval before high-risk execution. A useful approval UI includes:\n\n- the proposed action and why;\n- exact tool payload or diff;\n- data accessed;\n- estimated cost;\n- blast radius;\n- undo/rollback path;\n- expiration time.\n\n### Incident response\n\nAI incidents can be quality incidents even when infrastructure is healthy. Runbooks should include:\n\n1. Detect through outcome alert or user report.\n2. Identify prompt/model/retrieval/tool/version correlation.\n3. Freeze or roll back suspect versions.\n4. Enable fallback behavior.\n5. Preserve traces and examples.\n6. Add regression cases before re-release.\n\n### When not to use agents\n\nDo not use agents when a deterministic workflow is safer and cheaper, when the task must be fully auditable, when tool access cannot be bounded, or when errors are irreversible. Agent autonomy is a liability unless the task genuinely requires dynamic decisions."
        }
      ],
      "references": [
        {
          "label": "Google Cloud, *MLOps: Continuous delivery and automation pipelines in machine learning*",
          "url": "https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning"
        },
        {
          "label": "Sculley et al., *Hidden Technical Debt in Machine Learning Systems*",
          "url": "https://papers.nips.cc/paper/5656-hidden-technical-debt-in-machine-learning-systems"
        },
        {
          "label": "Google Cloud, *Training-serving skew*",
          "url": "https://cloud.google.com/blog/topics/developers-practitioners/monitor-models-training-serving-skew-vertex-ai"
        },
        {
          "label": "MLflow documentation",
          "url": "https://mlflow.org/docs/latest/index.html"
        },
        {
          "label": "AWS Well-Architected Framework, Machine Learning Lens",
          "url": "https://docs.aws.amazon.com/wellarchitected/latest/machine-learning-lens/welcome.html"
        },
        {
          "label": "Weights & Biases artifacts documentation",
          "url": "https://docs.wandb.ai/guides/artifacts/"
        },
        {
          "label": "Google SRE, *Service Level Objectives*",
          "url": "https://sre.google/sre-book/service-level-objectives/"
        },
        {
          "label": "gRPC documentation",
          "url": "https://grpc.io/docs/"
        },
        {
          "label": "vLLM documentation",
          "url": "https://docs.vllm.ai/"
        },
        {
          "label": "Robertson & Zaragoza, BM25",
          "url": "https://www.staff.city.ac.uk/~sbrp622/papers/foundations%5Fbm25%5Freview.pdf"
        },
        {
          "label": "Lewis et al., RAG",
          "url": "https://arxiv.org/abs/2005.11401"
        },
        {
          "label": "Hu et al., LoRA",
          "url": "https://arxiv.org/abs/2106.09685"
        },
        {
          "label": "Dao et al., *FlashAttention*",
          "url": "https://arxiv.org/abs/2205.14135"
        },
        {
          "label": "OpenAI, *A practical guide to building agents*",
          "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
        },
        {
          "label": "Hinton et al., *Distilling the Knowledge in a Neural Network*",
          "url": "https://arxiv.org/abs/1503.02531"
        },
        {
          "label": "Jacob et al., *Quantization and Training of Neural Networks*",
          "url": "https://arxiv.org/abs/1712.05877"
        },
        {
          "label": "Leviathan et al., *Fast Inference from Transformers via Speculative Decoding*",
          "url": "https://arxiv.org/abs/2211.17192"
        },
        {
          "label": "RAGAS documentation",
          "url": "https://docs.ragas.io/"
        },
        {
          "label": "DeepEval documentation",
          "url": "https://deepeval.com/docs/getting-started"
        },
        {
          "label": "scikit-learn model evaluation",
          "url": "https://scikit-learn.org/stable/modules/model_evaluation.html"
        },
        {
          "label": "scikit-learn probability calibration",
          "url": "https://scikit-learn.org/stable/modules/calibration.html"
        },
        {
          "label": "OpenTelemetry documentation",
          "url": "https://opentelemetry.io/docs/"
        },
        {
          "label": "NIST AI Risk Management Framework",
          "url": "https://www.nist.gov/itl/ai-risk-management-framework"
        },
        {
          "label": "OWASP Top 10 for LLM Applications",
          "url": "https://genai.owasp.org/llm-top-10/"
        },
        {
          "label": "OpenTelemetry GenAI semantic conventions",
          "url": "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/README.md"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Production AI Systems visual model",
          "diagram": "../diagrams/production-ai-platform.html",
          "nodes": [
            {
              "id": "sources",
              "label": "Enterprise Sources",
              "sublabel": "docs, events, OLTP, data lake",
              "explanation": "Production AI starts with governed data sources, ownership, retention policy, and permission metadata.",
              "type": "external"
            },
            {
              "id": "pipelines",
              "label": "Data Pipelines",
              "sublabel": "validation + lineage + versioning",
              "explanation": "Pipelines enforce schema, quality gates, lineage, versioning, backfills, and training/serving parity.",
              "type": "backend"
            },
            {
              "id": "features",
              "label": "Feature Store",
              "sublabel": "offline + online features",
              "explanation": "Feature stores reduce training/serving skew for traditional ML by reusing versioned feature definitions.",
              "type": "database"
            },
            {
              "id": "vectors",
              "label": "Vector Indexes",
              "sublabel": "embeddings + ACL metadata",
              "explanation": "Vector indexes power semantic retrieval. Metadata must carry tenant, ACL, freshness, source, and embedding model version.",
              "type": "database"
            },
            {
              "id": "experiments",
              "label": "Experiment Tracking",
              "sublabel": "metrics, configs, data digests",
              "explanation": "Experiment tracking records code, data digest, environment, configuration, metrics, and evaluation evidence.",
              "type": "backend"
            },
            {
              "id": "registry",
              "label": "Model + Prompt Registry",
              "sublabel": "versions, stages, approvals",
              "explanation": "Registries make models and prompts immutable release artifacts with ownership, review, stage, rollback, and audit history.",
              "type": "database"
            },
            {
              "id": "packaging",
              "label": "Artifact Packaging",
              "sublabel": "container + contracts + sha256",
              "explanation": "Package inference code, dependencies, schemas, artifact metadata, and service contracts into reproducible deployable units.",
              "type": "backend"
            },
            {
              "id": "serving",
              "label": "Inference Services",
              "sublabel": "batching, streaming, fallbacks",
              "explanation": "Serving handles admission control, batching, streaming, model routing, retries, timeouts, fallback, and hardware utilization.",
              "type": "backend"
            },
            {
              "id": "gateway",
              "label": "AI Gateway",
              "sublabel": "auth, quotas, budgets, routing",
              "explanation": "The gateway is the control plane for authentication, authorization, routing, budgets, cache policy, telemetry, and tenant attribution.",
              "type": "security"
            },
            {
              "id": "apps",
              "label": "Applications",
              "sublabel": "chat, search, agents, APIs",
              "explanation": "User-facing applications consume AI through controlled interfaces, not direct unmanaged model access.",
              "type": "frontend"
            },
            {
              "id": "observability",
              "label": "Observability + Evals",
              "sublabel": "traces, metrics, quality gates",
              "explanation": "Telemetry spans retrieval, prompts, models, tools, cost, latency, safety, and user outcomes.",
              "type": "cloud"
            },
            {
              "id": "release",
              "label": "Progressive Delivery",
              "sublabel": "shadow, canary, rollback",
              "explanation": "Release controllers use quality, safety, latency, and cost gates before increasing traffic.",
              "type": "security"
            },
            {
              "id": "humans",
              "label": "Human Review",
              "sublabel": "approval for high-risk actions",
              "explanation": "Human gates are required for high-impact, irreversible, regulated, or externally visible actions.",
              "type": "external"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "sources",
          "label": "Enterprise Sources",
          "sublabel": "docs, events, OLTP, data lake",
          "explanation": "Production AI starts with governed data sources, ownership, retention policy, and permission metadata.",
          "type": "external"
        },
        {
          "id": "pipelines",
          "label": "Data Pipelines",
          "sublabel": "validation + lineage + versioning",
          "explanation": "Pipelines enforce schema, quality gates, lineage, versioning, backfills, and training/serving parity.",
          "type": "backend"
        },
        {
          "id": "features",
          "label": "Feature Store",
          "sublabel": "offline + online features",
          "explanation": "Feature stores reduce training/serving skew for traditional ML by reusing versioned feature definitions.",
          "type": "database"
        },
        {
          "id": "vectors",
          "label": "Vector Indexes",
          "sublabel": "embeddings + ACL metadata",
          "explanation": "Vector indexes power semantic retrieval. Metadata must carry tenant, ACL, freshness, source, and embedding model version.",
          "type": "database"
        },
        {
          "id": "experiments",
          "label": "Experiment Tracking",
          "sublabel": "metrics, configs, data digests",
          "explanation": "Experiment tracking records code, data digest, environment, configuration, metrics, and evaluation evidence.",
          "type": "backend"
        },
        {
          "id": "registry",
          "label": "Model + Prompt Registry",
          "sublabel": "versions, stages, approvals",
          "explanation": "Registries make models and prompts immutable release artifacts with ownership, review, stage, rollback, and audit history.",
          "type": "database"
        },
        {
          "id": "packaging",
          "label": "Artifact Packaging",
          "sublabel": "container + contracts + sha256",
          "explanation": "Package inference code, dependencies, schemas, artifact metadata, and service contracts into reproducible deployable units.",
          "type": "backend"
        },
        {
          "id": "serving",
          "label": "Inference Services",
          "sublabel": "batching, streaming, fallbacks",
          "explanation": "Serving handles admission control, batching, streaming, model routing, retries, timeouts, fallback, and hardware utilization.",
          "type": "backend"
        },
        {
          "id": "gateway",
          "label": "AI Gateway",
          "sublabel": "auth, quotas, budgets, routing",
          "explanation": "The gateway is the control plane for authentication, authorization, routing, budgets, cache policy, telemetry, and tenant attribution.",
          "type": "security"
        },
        {
          "id": "apps",
          "label": "Applications",
          "sublabel": "chat, search, agents, APIs",
          "explanation": "User-facing applications consume AI through controlled interfaces, not direct unmanaged model access.",
          "type": "frontend"
        },
        {
          "id": "observability",
          "label": "Observability + Evals",
          "sublabel": "traces, metrics, quality gates",
          "explanation": "Telemetry spans retrieval, prompts, models, tools, cost, latency, safety, and user outcomes.",
          "type": "cloud"
        },
        {
          "id": "release",
          "label": "Progressive Delivery",
          "sublabel": "shadow, canary, rollback",
          "explanation": "Release controllers use quality, safety, latency, and cost gates before increasing traffic.",
          "type": "security"
        },
        {
          "id": "humans",
          "label": "Human Review",
          "sublabel": "approval for high-risk actions",
          "explanation": "Human gates are required for high-impact, irreversible, regulated, or externally visible actions.",
          "type": "external"
        }
      ]
    },
    {
      "id": "ai-cost-optimization",
      "title": "AI Cost Optimization",
      "category": "ai",
      "summary": "Token economics, observability, caching, context control, routing, and agent cost loops.",
      "sourcePath": "../ai/ai-cost-optimization.md",
      "diagram": "../diagrams/ai-cost-control-loop.html",
      "questions": [
        {
          "category": "General",
          "question": "What are the core cost meters for LLM applications?",
          "answer": "Input tokens, output tokens, cached tokens, batch-discounted tokens, reasoning tokens, embeddings, multimodal inputs, tool/service calls, and infrastructure. Output tokens often dominate because generation is serial.",
          "references": [
            {
              "label": "OpenAI API pricing concepts",
              "url": "https://platform.openai.com/docs/pricing"
            },
            {
              "label": "Anthropic prompt caching",
              "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching"
            }
          ],
          "focus": "obs"
        },
        {
          "category": "General",
          "question": "Why are output tokens expensive operationally?",
          "answer": "Each output token requires another decode step, so long outputs increase provider cost, GPU time, latency, and timeout risk. Controlling output length is often higher ROI than micro-optimizing input prompts.",
          "references": [
            {
              "label": "OpenAI API pricing concepts",
              "url": "https://platform.openai.com/docs/pricing"
            },
            {
              "label": "vLLM documentation",
              "url": "https://docs.vllm.ai/"
            }
          ],
          "focus": "obs"
        },
        {
          "category": "General",
          "question": "What is cost per successful task?",
          "answer": "Total model, retrieval, tool, infrastructure, and orchestration cost divided by successfully completed tasks. It is more meaningful than cost per request because retries and failures are included.",
          "references": [
            {
              "label": "LiteLLM documentation",
              "url": "https://docs.litellm.ai/"
            },
            {
              "label": "Langfuse documentation",
              "url": "https://langfuse.com/docs"
            }
          ],
          "focus": "analytics"
        },
        {
          "category": "General",
          "question": "What is an LLM gateway?",
          "answer": "A control point in front of model providers that handles routing, authentication, budgets, caching, telemetry, fallback, policy enforcement, and cost attribution.",
          "references": [
            {
              "label": "LiteLLM documentation",
              "url": "https://docs.litellm.ai/"
            },
            {
              "label": "Portkey documentation",
              "url": "https://portkey.ai/docs"
            }
          ],
          "focus": "gateway"
        },
        {
          "category": "General",
          "question": "Build vs buy an AI gateway?",
          "answer": "Build when requirements are simple or deeply custom; buy/adopt when you need mature multi-provider routing, observability integrations, governance, and faster time to value. Evaluate lock-in, data handling, latency, and extensibility.",
          "references": [
            {
              "label": "LiteLLM documentation",
              "url": "https://docs.litellm.ai/"
            },
            {
              "label": "Portkey documentation",
              "url": "https://portkey.ai/docs"
            }
          ],
          "focus": "gateway"
        },
        {
          "category": "General",
          "question": "What telemetry should every LLM call emit?",
          "answer": "Trace/span IDs, feature, tenant, user or session class, model, prompt version, input/output/cached tokens, latency, TTFT, cost estimate, cache status, tool count, finish reason, and outcome labels. Avoid logging raw sensitive content by default.",
          "references": [
            {
              "label": "Langfuse documentation",
              "url": "https://langfuse.com/docs"
            },
            {
              "label": "OpenTelemetry GenAI semantic conventions",
              "url": "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/README.md"
            }
          ],
          "focus": "gateway"
        },
        {
          "category": "General",
          "question": "What is context rot?",
          "answer": "As context grows, stale, duplicated, contradictory, or low-value content dilutes attention and increases cost while degrading behavior. It is both a quality and cost problem.",
          "references": [
            {
              "label": "Liu et al., *Lost in the Middle*",
              "url": "https://arxiv.org/abs/2307.03172"
            },
            {
              "label": "Anthropic context management / prompt engineering documentation",
              "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview"
            }
          ],
          "focus": "compress"
        },
        {
          "category": "General",
          "question": "Exact cache vs semantic cache?",
          "answer": "Exact cache hits only identical requests; semantic cache uses embeddings/ANN similarity to reuse responses for meaning-equivalent requests. Semantic cache has higher hit potential but higher false-hit risk.",
          "references": [
            {
              "label": "FAISS documentation and repository",
              "url": "https://github.com/facebookresearch/faiss"
            }
          ],
          "focus": "cache"
        },
        {
          "category": "General",
          "question": "How do you tune a semantic cache?",
          "answer": "Sweep similarity thresholds against labeled pairs, scope keys by tenant/permissions/model/prompt version, verify borderline hits, measure precision/recall of cache hits, and monitor downstream quality.",
          "references": [
            {
              "label": "FAISS documentation and repository",
              "url": "https://github.com/facebookresearch/faiss"
            }
          ],
          "focus": "cache"
        },
        {
          "category": "General",
          "question": "What breaks provider prompt caching?",
          "answer": "Changing content near the beginning of a prompt, inserting volatile timestamps or request IDs before stable content, reordering sections, or failing to meet provider-specific minimums/cache placement rules. Put stable content before volatile content.",
          "references": [
            {
              "label": "Anthropic prompt caching",
              "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching"
            },
            {
              "label": "OpenAI prompt caching",
              "url": "https://platform.openai.com/docs/guides/prompt-caching"
            }
          ],
          "focus": "cache"
        },
        {
          "category": "General",
          "question": "Compaction vs caching?",
          "answer": "Caching reuses prior responses or prompt prefixes; compaction reduces the context carried forward by summarizing, pruning, or externalizing state. They solve different problems and are complementary.",
          "references": [
            {
              "label": "Anthropic context management / prompt engineering documentation",
              "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview"
            },
            {
              "label": "OpenAI prompt caching",
              "url": "https://platform.openai.com/docs/guides/prompt-caching"
            }
          ],
          "focus": "compress"
        },
        {
          "category": "General",
          "question": "What tool output should be pruned first?",
          "answer": "Stale, verbose, duplicated, or superseded tool output that is no longer decision-relevant. Preserve errors, constraints, identifiers, commitments, and the latest authoritative state.",
          "references": [
            {
              "label": "Anthropic context management / prompt engineering documentation",
              "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview"
            },
            {
              "label": "OpenAI, *A practical guide to building agents*",
              "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
            }
          ],
          "focus": "compress"
        },
        {
          "category": "General",
          "question": "What is model distillation?",
          "answer": "Train a smaller student on teacher outputs or soft labels so the student handles a narrow high-volume task more cheaply. It requires representative data, evals, drift monitoring, and retraining when policies change.",
          "references": [
            {
              "label": "Hinton et al., *Distilling the Knowledge in a Neural Network*",
              "url": "https://arxiv.org/abs/1503.02531"
            }
          ],
          "focus": "cheap"
        },
        {
          "category": "General",
          "question": "What is prompt/context distillation?",
          "answer": "Replace repeated long instructions or examples with a shorter representation, a fine-tuned behavior, or a smaller specialized model. The danger is losing rare constraints that were present only in the long prompt.",
          "references": [
            {
              "label": "Hinton et al., *Distilling the Knowledge in a Neural Network*",
              "url": "https://arxiv.org/abs/1503.02531"
            },
            {
              "label": "Chen et al., *FrugalGPT*",
              "url": "https://arxiv.org/abs/2305.05176"
            }
          ],
          "focus": "compress"
        },
        {
          "category": "General",
          "question": "What is a model cascade?",
          "answer": "Send requests to a cheaper model first and escalate only when confidence, verification, or difficulty prediction indicates the expensive model is needed. FrugalGPT is a canonical example of cost-aware cascades.",
          "references": [
            {
              "label": "Chen et al., *FrugalGPT*",
              "url": "https://arxiv.org/abs/2305.05176"
            }
          ],
          "focus": "router"
        },
        {
          "category": "General",
          "question": "What is predictive model routing?",
          "answer": "A router predicts task difficulty or required capability before calling a model, then chooses the cheapest model expected to satisfy quality. It must be evaluated on cost-quality trade-offs, not demo accuracy.",
          "references": [
            {
              "label": "Ong et al., *RouteLLM*",
              "url": "https://arxiv.org/abs/2406.18665"
            }
          ],
          "focus": "router"
        },
        {
          "category": "General",
          "question": "How evaluate a model router?",
          "answer": "Use golden sets, replay matrices across candidate models, cost-quality curves, calibration, shadow scoring, canary rollout, and online monitoring. Metrics include performance gap recovered and cost reduction at fixed quality.",
          "references": [
            {
              "label": "Ong et al., *RouteLLM*",
              "url": "https://arxiv.org/abs/2406.18665"
            }
          ],
          "focus": "router"
        },
        {
          "category": "General",
          "question": "Why do agents amplify cost?",
          "answer": "Agents repeatedly include history, tool schemas, tool outputs, and intermediate reasoning in context; branches and retries multiply calls. A small per-step cost can explode across long trajectories.",
          "references": [
            {
              "label": "OpenAI, *A practical guide to building agents*",
              "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
            },
            {
              "label": "Yao et al., *ReAct*",
              "url": "https://arxiv.org/abs/2210.03629"
            }
          ],
          "focus": "analytics"
        },
        {
          "category": "General",
          "question": "What is a retry spiral?",
          "answer": "A loop where the agent repeatedly retries the same failing tool or prompt without changing state or strategy. Detect with counters, repeated state hashes, semantic similarity, and watchdog budgets.",
          "references": [
            {
              "label": "OpenAI, *A practical guide to building agents*",
              "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
            },
            {
              "label": "Yao et al., *ReAct*",
              "url": "https://arxiv.org/abs/2210.03629"
            }
          ],
          "focus": "gateway"
        },
        {
          "category": "General",
          "question": "How stop runaway agents?",
          "answer": "Set max steps, max cost, max elapsed time, tool retry limits, semantic repetition detection, progress checks, circuit breakers, and human escalation. Persist state externally so a fresh restart is possible.",
          "references": [
            {
              "label": "OpenAI, *A practical guide to building agents*",
              "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
            },
            {
              "label": "Yao et al., *ReAct*",
              "url": "https://arxiv.org/abs/2210.03629"
            }
          ],
          "focus": "cache"
        },
        {
          "category": "General",
          "question": "ReAct vs plan-then-execute for cost?",
          "answer": "ReAct can adapt locally but may carry growing context at every step. Plan-then-execute creates a budgeting and pruning boundary, but may require expensive replanning when assumptions fail.",
          "references": [
            {
              "label": "Yao et al., *ReAct*",
              "url": "https://arxiv.org/abs/2210.03629"
            },
            {
              "label": "Anthropic, *Building effective agents*",
              "url": "https://www.anthropic.com/engineering/building-effective-agents"
            }
          ],
          "focus": "obs"
        },
        {
          "category": "General",
          "question": "What is semantic convergence?",
          "answer": "The point where new iterations no longer add meaningful information, measurable through embedding similarity, edit distance, evaluator score deltas, or progress metrics. Stop or summarize when marginal progress approaches zero.",
          "references": [
            {
              "label": "OpenAI, *A practical guide to building agents*",
              "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
            },
            {
              "label": "Wang et al., *Self-Consistency Improves Chain of Thought Reasoning*",
              "url": "https://arxiv.org/abs/2203.11171"
            }
          ],
          "focus": "cache"
        },
        {
          "category": "General",
          "question": "When not optimize cost?",
          "answer": "When quality, safety, compliance, or user trust dominate; when traffic is too small to justify engineering time; or when measurement quality is too poor to know whether optimization helped.",
          "references": [
            {
              "label": "LiteLLM documentation",
              "url": "https://docs.litellm.ai/"
            },
            {
              "label": "Langfuse documentation",
              "url": "https://langfuse.com/docs"
            }
          ],
          "focus": "obs"
        }
      ],
      "sections": [
        {
          "title": "AI Cost Dynamics",
          "body": "### Cost foundations\n\nLLM cost is not a single number. The core meters are:\n\n| Meter | Why it matters |\n|---|---|\n| Input tokens | prompt, instructions, retrieved documents, history, tool schemas |\n| Output tokens | generated answer; usually serial and latency-sensitive |\n| Cached tokens | cheaper when provider or platform can reuse stable prefixes |\n| Batch tokens | asynchronous batch APIs may offer discounts with delayed completion |\n| Reasoning tokens | hidden or explicit intermediate reasoning compute on reasoning models |\n| Embeddings | indexing and query-time vectorization |\n| Tool/multimodal | images, audio, video, OCR, web browsing, external APIs |\n| Infrastructure | GPU, CPU, memory, network, gateway, vector DB, observability |\n\nThe public price sheet is only the starting point. Real cost includes retries, cache misses, fallbacks, evals, guardrails, and failed tasks.\n\n### Tokenomics in agentic systems\n\nA naive single-turn estimate is:\n\n```text\ncost/request = input_tokens × input_price + output_tokens × output_price\n```\n\nAn agentic estimate is closer to:\n\n```text\ncost/task = Σ steps [\n  step_input_tokens × input_price\n  + step_output_tokens × output_price\n  + tool_cost\n  + retrieval_cost\n]\n+ retry/failure cost\n+ evaluation/guardrail cost\n```\n\nInput tokens grow because every step may resend instructions, history, tool schemas, and observations. Multi-agent fan-out multiplies this growth. The most important interview insight is that agent cost is path-dependent, not fixed per user request.\n\n### Latency metrics\n\n- **TTFT** — time to first token; shapes perceived responsiveness.\n- **Inter-token latency** — time between streamed tokens.\n- **End-to-end latency** — full completion including retrieval, tools, validation.\n- **Queueing delay** — waiting for scheduler or capacity.\n- **Tail latency** — p95/p99, often dominated by long outputs, tool retries, or cold capacity.\n\nCost and latency are coupled. Larger models may reduce retries but cost more per token; smaller models may be cheaper but produce more failed tasks. Measure cost per successful outcome.\n\n### Cost amplifiers\n\n- long system prompts repeated on every call;\n- tool schemas included for tools rarely used;\n- unbounded chat history;\n- verbose tool results;\n- retrieval over-fetching;\n- multi-agent fan-out;\n- reflection loops;\n- redundant verification;\n- unbounded output generation;\n- provider fallback chains triggered unnecessarily."
        },
        {
          "title": "Cost Observability",
          "body": "### What to instrument\n\nEvery model call should emit structured telemetry:\n\n```json\n{\n  \"trace_id\": \"tr_123\",\n  \"feature\": \"support-chat\",\n  \"tenant\": \"tenant-a\",\n  \"model\": \"model-x\",\n  \"prompt_version\": \"support-v17\",\n  \"input_tokens\": 2410,\n  \"cached_input_tokens\": 1800,\n  \"output_tokens\": 220,\n  \"ttft_ms\": 420,\n  \"latency_ms\": 2100,\n  \"cache_status\": \"provider-hit\",\n  \"estimated_cost_usd\": 0.0061,\n  \"outcome\": \"resolved\"\n}\n```\n\nOpenTelemetry GenAI semantic conventions standardize many span names and attributes, but sensitive content capture must be controlled separately. Metadata logging and content logging are different decisions.\n\n### Privacy-aware observability\n\nDo not log raw prompts and documents by default. Use:\n\n- metadata-first telemetry;\n- redaction and hashing;\n- sampled content capture with explicit policy;\n- retention limits;\n- tenant-aware access controls;\n- separate audit paths for regulated data.\n\n### Attribution hierarchy\n\nCost should be attributable by:\n\n1. organization or business unit;\n2. product/feature;\n3. tenant/customer;\n4. workflow/agent;\n5. model/provider;\n6. prompt/version;\n7. user/session class.\n\nThe goal is to find the few features driving most spend. In many systems, one verbose workflow or one high-volume low-value automation dominates the bill.\n\n### Baseline diagnostics\n\nBefore optimizing, produce:\n\n- top cost drivers by feature/model/tenant;\n- input vs output token split;\n- cache hit rate;\n- retry/failure rate;\n- cost per successful task;\n- context-length distribution;\n- tool-call count distribution;\n- model mix and escalation rate;\n- waste rate: calls with no user value or failed outcome."
        },
        {
          "title": "Gateways and Optimization Control Planes",
          "body": "### LLM gateway responsibilities\n\n- provider abstraction;\n- routing and fallback;\n- budgets and rate limits;\n- cache lookup/write;\n- telemetry emission;\n- prompt/model version metadata;\n- PII/policy controls;\n- cost attribution;\n- eval sampling.\n\nGateway examples mentioned in the public course outline include LiteLLM, Portkey, Kong, Cloudflare, and OpenRouter. Observability stacks include Langfuse, LangSmith, Helicone, Arize Phoenix, W&B Weave, and Braintrust. Selection depends on hosting model, data controls, protocol support, latency, ecosystem fit, and pricing.\n\n### Optimization stack by usual ROI\n\n1. Remove unnecessary calls and output length.\n2. Add exact/provider caching.\n3. Reduce context growth and tool-output bloat.\n4. Route easy traffic to cheaper models.\n5. Add semantic caching with strict verification.\n6. Batch asynchronous work.\n7. Distill narrow repeated tasks.\n8. Consider self-hosting only with sustained volume and operational maturity."
        },
        {
          "title": "Token Efficiency Techniques",
          "body": "### Exact-match response caching\n\nExact caching is safest when inputs are deterministic and authorization scope is explicit. Key material should include:\n\n- tenant/permission scope;\n- model and provider;\n- prompt/template version;\n- normalized user input;\n- retrieval corpus/version;\n- relevant output constraints.\n\nDo not cache personalized or permission-sensitive answers in a globally shared key.\n\n### Semantic caching\n\nSemantic caching embeds the incoming request, searches prior requests by ANN similarity, and reuses a response when similarity exceeds a threshold.\n\nPipeline:\n\n```mermaid\nflowchart LR\n    Q[New request] --> E[Embed]\n    E --> ANN[ANN search]\n    ANN --> T{Similar enough?}\n    T -->|yes| Scope{Same tenant + permissions?}\n    Scope -->|yes| Verify[Optional verifier]\n    Verify -->|pass| Hit[Serve cached response]\n    T -->|no| Miss[Call model]\n    Scope -->|no| Miss\n    Verify -->|fail| Miss\n    Miss --> Store[Store response + embedding]\n```\n\nFailure taxonomy:\n\n- **false hit**: similar question but different correct answer;\n- **stale hit**: answer changed after policy/data update;\n- **privacy hit**: correct text returned to wrong user/tenant;\n- **format hit**: answer text right but schema/version wrong;\n- **adversarial hit**: attacker intentionally nudges query toward harmful cache entry.\n\nHarden with scoped keys, corpus/model/prompt versions, verifier models for borderline cases, TTLs, and quality monitoring.\n\n### Provider prompt caching\n\nProvider caches usually reuse stable prompt prefixes. The cache-friendly order is:\n\n1. stable system instructions;\n2. stable examples and schemas;\n3. semi-stable tenant context;\n4. volatile user request;\n5. volatile retrieval/tool observations.\n\nCache-busting anti-patterns:\n\n- timestamps/request IDs near the start;\n- random ordering of examples;\n- changing whitespace or serialization nondeterministically;\n- putting volatile memory before stable instructions;\n- unnecessary prompt rewrites each call.\n\n### Context compression\n\nCompaction strategies:\n\n- truncate oldest low-value turns;\n- summarize conversation state;\n- extract durable facts into external memory;\n- prune stale tool outputs;\n- replace raw documents with cited extracted facts;\n- restart with a clean state package after failure.\n\nNeedle-recall tests are useful: insert a critical fact deep in history and measure whether each compaction strategy preserves it. Compare cost reduction against recall loss.\n\n### Attention sinks and window management\n\nModels often rely on early tokens as anchors. Naively dropping the beginning can remove instructions or important commitments. Safer compaction preserves:\n\n- system/task constraints;\n- user goal;\n- unresolved errors;\n- identifiers and decisions;\n- authoritative latest state;\n- citations/evidence references.\n\n### Distillation\n\nTypes:\n\n- **Prompt distillation**: compress repeated instructions/examples.\n- **Context distillation**: convert repeated context into durable memory or tool state.\n- **Model distillation**: train a smaller student using teacher outputs, soft labels, or sequence-level supervision.\n\nA distilled router can classify high-volume request types cheaply. The failure mode is staleness: when policy or product behavior changes, the student continues applying old rules. Monitor drift and retrain with versioned datasets."
        },
        {
          "title": "Intelligent Routing and Model Cascades",
          "body": "### Cost-quality-latency trade-off\n\nModel routing exists because easy requests do not always need frontier capability. The optimization objective is not “highest benchmark score”; it is maximum quality subject to budget or minimum cost subject to quality.\n\nA useful mental model:\n\n```text\nexpected_cost(route) =\n  cheap_model_cost\n  + escalation_probability × expensive_model_cost\n  + verification_cost\n  + failure_cost\n```\n\n### Cascade pattern\n\nFrugalGPT-style cascade:\n\n1. Call the cheapest capable model.\n2. Score or verify output.\n3. Accept if confidence/quality is sufficient.\n4. Escalate to the next stronger model otherwise.\n5. Learn which request types need which tier.\n\nCascades can reduce cost but increase tail latency and complexity. Verification itself can cost as much as the saved inference if poorly designed.\n\n### Routing framework\n\nUse three questions:\n\n- **WHEN** is routing decided? before generation, after draft, per agent step, or after verification failure?\n- **SIGNAL** is used? prompt features, embeddings, user tier, task type, confidence, verifier output, historical outcome?\n- **COMPUTE** decides? rules, classifier, vector similarity, bandit/learning system, or LLM judge?\n\nRouting can be predictive (choose before calling target model) or non-predictive (cascade based on response quality). Hybrid systems use cheap rules first and learned models for ambiguous cases.\n\n### RouteLLM and router evaluation\n\nRouteLLM demonstrates learned routing between strong and weak models using preference data and calibration. Important evaluation concepts include cost reduction at fixed quality and performance gap recovered. Exact implementation details vary; the interview point is to compare routers on cost-quality curves rather than anecdotes.\n\nOffline certification:\n\n- golden sets across difficulty levels;\n- replay matrix of model outputs;\n- routing decision correctness;\n- calibration of confidence;\n- cost and latency simulation;\n- adversarial/distribution-shift slices.\n\nOnline monitoring:\n\n- routing distribution;\n- escalation rate;\n- shadow scoring;\n- canary/interleaving;\n- cost per successful task;\n- quality drift by cohort.\n\n### Agent-step routing\n\nDifferent agent steps need different capability:\n\n- extraction/classification → cheap model;\n- tool argument generation → schema-strong model;\n- complex planning/reasoning → stronger model;\n- final user synthesis → quality/style-optimized model.\n\nThis is often safer than routing the entire conversation to one model tier."
        },
        {
          "title": "Agentic Workflow Optimization",
          "body": "### Why multi-agent loops are expensive\n\nMulti-agent systems create cost through:\n\n- decomposition fan-out;\n- duplicated system prompts;\n- independent context windows;\n- cross-agent message passing;\n- evaluator/reflection loops;\n- retries and dead-end exploration.\n\nThey can still win when parallelism reduces wall-clock time or context isolation prevents contamination. Measure the benefit.\n\n### Loop topologies\n\n- **Orchestrator-worker**: central planner delegates tasks.\n- **Evaluator-optimizer**: generator and critic iterate.\n- **Peer debate**: agents compare positions; expensive and noisy.\n- **Blackboard**: agents read/write shared state; flexible but hard to govern.\n\nThe topology determines both cost and failure modes.\n\n### Runaway taxonomy\n\n- **Retry spiral**: same failing call repeated.\n- **Ping-pong delegation**: agents hand work back and forth.\n- **Oscillation**: alternating between two incompatible solutions.\n- **Goal drift**: agent gradually optimizes a different objective.\n- **Amplification**: small error copied and expanded across branches.\n- **Context rot**: stale state overwhelms current instructions.\n\n### Detection and state hygiene\n\nDetection signals:\n\n- hard counters for tool errors/retries;\n- repeated state hash;\n- semantic similarity between consecutive steps;\n- lack of new artifacts or progress metrics;\n- watchdog agent or deterministic monitor;\n- cost/time budget thresholds.\n\nState cleansing techniques:\n\n- truncate irrelevant history;\n- retention policy by information type;\n- compact stable summaries;\n- external memory for durable facts;\n- fresh restart with clean state;\n- convert failures into explicit constraints;\n- deduplicate errors and observations.\n\n### Planning and convergence\n\nReAct adapts step by step; plan-then-execute creates a global structure. Tree search explores alternatives but can explode cost. Pruning, verifier scores, and semantic convergence detection are required.\n\nSemantic convergence signals:\n\n- high embedding similarity between iterations;\n- small edit distance;\n- no evaluator score improvement;\n- repeated citations/artifacts;\n- diminishing new information per step.\n\nConvergence means “stop or summarize”; stagnation means “change strategy or escalate.” They look similar superficially, so measure progress artifacts, not just text similarity.\n\n### Speculative execution\n\nModel-level speculative decoding uses a draft model to propose tokens and a target model to verify them. Agent-level speculation can precompute likely next steps or tool results, but unsafe speculation must never execute irreversible actions.\n\n### Co-design\n\nThe highest ROI comes from co-designing:\n\n- tool surface;\n- model choice;\n- prompt structure;\n- eval/verifier;\n- caching;\n- infrastructure;\n- human escalation.\n\nA broken research agent is rarely fixed by one trick. Usually the fix is smaller context, better tools, bounded planning, verifiable progress, and cheaper model routing together."
        }
      ],
      "references": [
        {
          "label": "OpenAI API pricing concepts",
          "url": "https://platform.openai.com/docs/pricing"
        },
        {
          "label": "Anthropic prompt caching",
          "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching"
        },
        {
          "label": "vLLM documentation",
          "url": "https://docs.vllm.ai/"
        },
        {
          "label": "LiteLLM documentation",
          "url": "https://docs.litellm.ai/"
        },
        {
          "label": "Langfuse documentation",
          "url": "https://langfuse.com/docs"
        },
        {
          "label": "Portkey documentation",
          "url": "https://portkey.ai/docs"
        },
        {
          "label": "OpenTelemetry GenAI semantic conventions",
          "url": "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/README.md"
        },
        {
          "label": "Liu et al., *Lost in the Middle*",
          "url": "https://arxiv.org/abs/2307.03172"
        },
        {
          "label": "Anthropic context management / prompt engineering documentation",
          "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview"
        },
        {
          "label": "FAISS documentation and repository",
          "url": "https://github.com/facebookresearch/faiss"
        },
        {
          "label": "OpenAI prompt caching",
          "url": "https://platform.openai.com/docs/guides/prompt-caching"
        },
        {
          "label": "OpenAI, *A practical guide to building agents*",
          "url": "https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf"
        },
        {
          "label": "Hinton et al., *Distilling the Knowledge in a Neural Network*",
          "url": "https://arxiv.org/abs/1503.02531"
        },
        {
          "label": "Chen et al., *FrugalGPT*",
          "url": "https://arxiv.org/abs/2305.05176"
        },
        {
          "label": "Ong et al., *RouteLLM*",
          "url": "https://arxiv.org/abs/2406.18665"
        },
        {
          "label": "Yao et al., *ReAct*",
          "url": "https://arxiv.org/abs/2210.03629"
        },
        {
          "label": "Anthropic, *Building effective agents*",
          "url": "https://www.anthropic.com/engineering/building-effective-agents"
        },
        {
          "label": "Wang et al., *Self-Consistency Improves Chain of Thought Reasoning*",
          "url": "https://arxiv.org/abs/2203.11171"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "AI Cost Optimization visual model",
          "diagram": "../diagrams/ai-cost-control-loop.html",
          "nodes": [
            {
              "id": "requests",
              "label": "Product Requests",
              "sublabel": "features, tenants, users",
              "explanation": "Cost starts at product demand. Attribute every request to feature, tenant, workflow, and outcome.",
              "type": "external"
            },
            {
              "id": "gateway",
              "label": "LLM Gateway",
              "sublabel": "budgets + routing + telemetry",
              "explanation": "The gateway centralizes provider access, budgets, routing, caching, fallback, and cost telemetry.",
              "type": "security"
            },
            {
              "id": "cache",
              "label": "Cache Layer",
              "sublabel": "exact, semantic, provider prefix",
              "explanation": "Caches avoid repeated model work. Semantic caches need permission scoping, thresholds, verifier checks, and staleness controls.",
              "type": "database"
            },
            {
              "id": "compress",
              "label": "Context Compression",
              "sublabel": "prune, compact, external memory",
              "explanation": "Compression removes stale tool output and redundant history while preserving goals, constraints, errors, and authoritative state.",
              "type": "backend"
            },
            {
              "id": "router",
              "label": "Model Router",
              "sublabel": "rules + difficulty prediction",
              "explanation": "Routers choose the cheapest model expected to satisfy quality. Cascades escalate only when confidence or verification fails.",
              "type": "backend"
            },
            {
              "id": "cheap",
              "label": "Small / Cheap Models",
              "sublabel": "high-volume simple tasks",
              "explanation": "Small models handle classification, extraction, routing, and straightforward generation at lower cost.",
              "type": "cloud"
            },
            {
              "id": "strong",
              "label": "Frontier Models",
              "sublabel": "difficult or high-risk tasks",
              "explanation": "Frontier models are reserved for tasks where their quality benefit exceeds token, latency, and verification cost.",
              "type": "cloud"
            },
            {
              "id": "tools",
              "label": "Tools + Retrieval",
              "sublabel": "APIs, vector search, workflows",
              "explanation": "Tools and retrieval add their own cost and can amplify token use through verbose observations.",
              "type": "messagebus"
            },
            {
              "id": "obs",
              "label": "Cost Observability",
              "sublabel": "tokens, TTFT, latency, outcome",
              "explanation": "Telemetry captures model, prompt version, token types, latency, cache status, tool count, cost, and task outcome.",
              "type": "cloud"
            },
            {
              "id": "analytics",
              "label": "Unit Economics",
              "sublabel": "cost per successful task",
              "explanation": "Unit economics include retries, failed tasks, evals, guardrails, tools, and infrastructure—not just list token price.",
              "type": "database"
            },
            {
              "id": "optimize",
              "label": "Optimization Backlog",
              "sublabel": "ROI-ranked changes + gates",
              "explanation": "Optimizations ship behind quality evals and progressive rollout. Cost reduction that damages outcomes is not savings.",
              "type": "security"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "requests",
          "label": "Product Requests",
          "sublabel": "features, tenants, users",
          "explanation": "Cost starts at product demand. Attribute every request to feature, tenant, workflow, and outcome.",
          "type": "external"
        },
        {
          "id": "gateway",
          "label": "LLM Gateway",
          "sublabel": "budgets + routing + telemetry",
          "explanation": "The gateway centralizes provider access, budgets, routing, caching, fallback, and cost telemetry.",
          "type": "security"
        },
        {
          "id": "cache",
          "label": "Cache Layer",
          "sublabel": "exact, semantic, provider prefix",
          "explanation": "Caches avoid repeated model work. Semantic caches need permission scoping, thresholds, verifier checks, and staleness controls.",
          "type": "database"
        },
        {
          "id": "compress",
          "label": "Context Compression",
          "sublabel": "prune, compact, external memory",
          "explanation": "Compression removes stale tool output and redundant history while preserving goals, constraints, errors, and authoritative state.",
          "type": "backend"
        },
        {
          "id": "router",
          "label": "Model Router",
          "sublabel": "rules + difficulty prediction",
          "explanation": "Routers choose the cheapest model expected to satisfy quality. Cascades escalate only when confidence or verification fails.",
          "type": "backend"
        },
        {
          "id": "cheap",
          "label": "Small / Cheap Models",
          "sublabel": "high-volume simple tasks",
          "explanation": "Small models handle classification, extraction, routing, and straightforward generation at lower cost.",
          "type": "cloud"
        },
        {
          "id": "strong",
          "label": "Frontier Models",
          "sublabel": "difficult or high-risk tasks",
          "explanation": "Frontier models are reserved for tasks where their quality benefit exceeds token, latency, and verification cost.",
          "type": "cloud"
        },
        {
          "id": "tools",
          "label": "Tools + Retrieval",
          "sublabel": "APIs, vector search, workflows",
          "explanation": "Tools and retrieval add their own cost and can amplify token use through verbose observations.",
          "type": "messagebus"
        },
        {
          "id": "obs",
          "label": "Cost Observability",
          "sublabel": "tokens, TTFT, latency, outcome",
          "explanation": "Telemetry captures model, prompt version, token types, latency, cache status, tool count, cost, and task outcome.",
          "type": "cloud"
        },
        {
          "id": "analytics",
          "label": "Unit Economics",
          "sublabel": "cost per successful task",
          "explanation": "Unit economics include retries, failed tasks, evals, guardrails, tools, and infrastructure—not just list token price.",
          "type": "database"
        },
        {
          "id": "optimize",
          "label": "Optimization Backlog",
          "sublabel": "ROI-ranked changes + gates",
          "explanation": "Optimizations ship behind quality evals and progressive rollout. Cost reduction that damages outcomes is not savings.",
          "type": "security"
        }
      ]
    },
    {
      "id": "agentic-engineering-claude-code",
      "title": "Agentic Engineering with Claude Code",
      "category": "ai",
      "summary": "Agentic loops, memory, skills, MCP, hooks, worktrees, validation, and parallel agents.",
      "sourcePath": "../ai/agentic-engineering-claude-code.md",
      "diagram": "../diagrams/agentic-engineering-loop.html",
      "questions": [
        {
          "category": "General",
          "question": "What is the agentic loop?",
          "answer": "The agent gathers context, chooses and executes an action, observes the result, verifies it, and repeats or stops. Quality depends as much on context and validation as on the model.",
          "references": [
            {
              "label": "Anthropic, *Claude Code overview*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/overview"
            },
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "Why is context engineering important for coding agents?",
          "answer": "A coding agent has finite working memory. Relevant conventions, architecture, commands, and constraints must be supplied at the right time; irrelevant or contradictory context increases cost and errors.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic, *Claude Code memory*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/memory"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "What belongs in a `CLAUDE.md`?",
          "answer": "Stable project facts: architecture, commands, coding conventions, forbidden actions, verification steps, ownership boundaries, and examples. Keep it concise and current; do not paste the whole repository.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic, *Claude Code memory*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/memory"
            }
          ],
          "focus": "repo"
        },
        {
          "category": "General",
          "question": "What is the “fresh and condensed” principle?",
          "answer": "Give the agent a fresh, compact representation of the state it needs rather than an ever-growing transcript. Summarize durable facts, remove stale noise, and preserve unresolved constraints.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic prompt engineering/context guidance",
              "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "What is lazy loading in agent context?",
          "answer": "Load detailed documentation or domain knowledge only when the current task requires it, rather than filling the context window upfront. This improves signal-to-noise and reduces cost.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic, *Claude Code memory*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/memory"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "What is a skill in an agentic coding system?",
          "answer": "A reusable workflow packaged with instructions, examples, resources, and invocation metadata so the agent can perform a repeatable task consistently. Skills are operational procedures, not just prompts.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic, *Claude Code skills*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/skills"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "When should you create a skill?",
          "answer": "When a workflow is repeated, has a stable definition of done, benefits from project-specific knowledge, and can be verified. One-off exploratory work usually does not need a skill.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic, *Claude Code skills*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/skills"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "What is MCP?",
          "answer": "Model Context Protocol is an open protocol for connecting AI applications to external tools, resources, and prompts through a standardized client-server interface.",
          "references": [
            {
              "label": "Model Context Protocol",
              "url": "https://modelcontextprotocol.io/"
            }
          ],
          "focus": "tools"
        },
        {
          "category": "General",
          "question": "When should you not use MCP?",
          "answer": "When a simple CLI/API call is sufficient, when the server returns noisy or oversized output, when token cost outweighs value, or when security/scoping cannot be controlled properly.",
          "references": [
            {
              "label": "Model Context Protocol",
              "url": "https://modelcontextprotocol.io/"
            },
            {
              "label": "Anthropic, *Claude Code MCP*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/mcp"
            }
          ],
          "focus": "tools"
        },
        {
          "category": "General",
          "question": "What is a self-correcting chain?",
          "answer": "A loop in which the agent builds, inspects evidence such as screenshots or console output, detects a mismatch, repairs it, and verifies again without requiring a human to paste errors manually.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic, *Claude Code hooks*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/hooks"
            }
          ],
          "focus": "evidence"
        },
        {
          "category": "General",
          "question": "Why use hooks with coding agents?",
          "answer": "Hooks enforce deterministic validation or policy at lifecycle points: before/after tool use, on stop, on notification, or after subagent completion. They turn validation into infrastructure rather than memory.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic, *Claude Code settings and permissions*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/settings"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "How do permissions reduce agent risk?",
          "answer": "Permissions restrict which tools and actions the agent can perform autonomously. High-risk actions should require approval, be isolated, or be blocked entirely.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic, *Claude Code settings and permissions*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/settings"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "Subagents vs separate agent instances?",
          "answer": "Subagents are centrally managed and usually cheaper/simpler; separate instances or agent teams provide stronger isolation and parallelism but increase coordination, merge, and cost overhead.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic, *Claude Code subagents*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/sub-agents"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "Why use git worktrees for parallel agents?",
          "answer": "Worktrees isolate concurrent changes in separate working directories, reducing interference. They still require clear ownership boundaries, integration, conflict resolution, and validation.",
          "references": [
            {
              "label": "Anthropic, *Claude Code subagents*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/sub-agents"
            },
            {
              "label": "Git worktree documentation",
              "url": "https://git-scm.com/docs/git-worktree"
            }
          ],
          "focus": "agent"
        },
        {
          "category": "General",
          "question": "What is the review bottleneck?",
          "answer": "If agents generate changes faster than humans can understand and validate them, review becomes the constraint. The solution is smaller scoped diffs, automated checks, evidence, and clear ownership—not more unreviewed output.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic, *Claude Code subagents*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/sub-agents"
            }
          ],
          "focus": "review"
        },
        {
          "category": "General",
          "question": "What are the Five Pillars of agentic engineering?",
          "answer": "Public summaries describe them as context engineering, agentic validation, agentic tooling, agentic codebases, and compound engineering. Treat this as a framework for designing the environment around the agent, not as a model feature.",
          "references": [
            {
              "label": "Sangam Pandey, *The Five Pillars of Agentic Engineering*",
              "url": "https://sangampandey.info/blog/agentic-engineering-five-pillars"
            }
          ],
          "focus": "engineer"
        },
        {
          "category": "General",
          "question": "What is compound engineering?",
          "answer": "Each completed task improves the system for the next task: better rules, tests, skills, docs, harnesses, and reusable context. The output is not only code; it is increased future leverage.",
          "references": [
            {
              "label": "Sangam Pandey, *The Five Pillars of Agentic Engineering*",
              "url": "https://sangampandey.info/blog/agentic-engineering-five-pillars"
            },
            {
              "label": "Anthropic, *Building effective agents*",
              "url": "https://www.anthropic.com/engineering/building-effective-agents"
            }
          ],
          "focus": "compound"
        },
        {
          "category": "General",
          "question": "How audit a codebase for AI-readiness?",
          "answer": "Check whether architecture is documented, commands are discoverable, tests are fast and reliable, conventions are consistent, boundaries are clear, and verification can run unattended.",
          "references": [
            {
              "label": "Sangam Pandey, *The Five Pillars of Agentic Engineering*",
              "url": "https://sangampandey.info/blog/agentic-engineering-five-pillars"
            },
            {
              "label": "Anthropic, *Building effective agents*",
              "url": "https://www.anthropic.com/engineering/building-effective-agents"
            }
          ],
          "focus": "hooks"
        },
        {
          "category": "General",
          "question": "What is a validation harness?",
          "answer": "The automated combination of tests, lint, type checks, build, security checks, browser verification, fixtures, and hooks that lets agents validate work without a human manually reconstructing feedback.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Anthropic, *Claude Code hooks*",
              "url": "https://docs.anthropic.com/en/docs/claude-code/hooks"
            }
          ],
          "focus": "hooks"
        },
        {
          "category": "General",
          "question": "What is the human role in agentic engineering?",
          "answer": "Humans define intent, constraints, architecture, acceptance criteria, risk boundaries, and final review. Agents execute and self-check; responsibility does not disappear.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/claude-code"
            },
            {
              "label": "Sangam Pandey, *The Five Pillars of Agentic Engineering*",
              "url": "https://sangampandey.info/blog/agentic-engineering-five-pillars"
            }
          ],
          "focus": "engineer"
        }
      ],
      "sections": [
        {
          "title": "Claude Code Fundamentals",
          "body": "### The agentic loop\n\n```mermaid\nsequenceDiagram\n    participant U as Engineer\n    participant A as Agent\n    participant R as Repository\n    participant V as Validation harness\n    U->>A: Goal + constraints\n    A->>R: Inspect files, tests, docs, diffs\n    A->>A: Plan next bounded action\n    A->>R: Edit / execute tool\n    A->>V: Run tests, lint, build, browser check\n    V-->>A: Evidence: pass/fail/logs/screenshots\n    alt verified\n        A-->>U: concise result + reviewable diff\n    else failed\n        A->>A: diagnose and repair or stop\n    end\n```\n\nA weak loop is “prompt → code → hope.” A strong loop is instrumented and repeatable.\n\n### Permission model as a control surface\n\nThe public course outline names several modes: default, accept edits, plan, don't ask, and bypass permissions. Exact product names and behavior can change; the concept is stable:\n\n| Control level | Appropriate use |\n|---|---|\n| read/plan only | unfamiliar repo, incident analysis, high-risk system |\n| approve edits | normal development with human supervision |\n| autonomous safe tools | sandboxed or well-tested project |\n| broad autonomy | only with strong isolation, validation, and revocation |\n\nInterview rule: autonomy must be earned through evidence. Do not bypass permissions because validation is weak; strengthen validation first.\n\n### Context engineering for coding agents\n\nThe context window is finite working memory. Useful context is:\n\n- current goal and non-goals;\n- relevant architectural rules;\n- exact commands and environment facts;\n- ownership boundaries;\n- examples of good patterns;\n- failing test output or evidence;\n- constraints from prior attempts.\n\nHarmful context is:\n\n- stale assumptions;\n- entire files unrelated to the task;\n- contradictory instructions;\n- verbose logs without signal;\n- duplicated conventions;\n- unmarked generated guesses.\n\n### Writing a durable `CLAUDE.md`\n\nKeep it short enough to be read. Recommended sections:\n\n```markdown\n# Project Rules\n- Language/framework/version\n- Run/test/build commands\n- Architecture boundaries\n- Coding conventions\n- Security rules\n- Verification checklist\n- Never do\n```\n\nA good `CLAUDE.md` changes outcomes because it prevents repeated mistakes. A bad one is a dumping ground. Every line should answer: “What mistake does this prevent?”\n\n### Second Brain and persistent memory\n\nA Second Brain is external project memory: architecture decisions, recurring failures, debugging notes, canonical commands, and domain facts. It persists across sessions and is lazy-loaded when relevant.\n\nRules:\n\n- memory must be curated, not a transcript archive;\n- store facts with provenance and date;\n- remove superseded rules;\n- separate user preference, project truth, and temporary task state;\n- never store secrets.\n\n### Lazy loading\n\nLazy loading means the agent starts with a compact map and retrieves detail only when needed. Example:\n\n1. Load `CLAUDE.md` and architecture map.\n2. Identify relevant module.\n3. Read module docs and tests.\n4. Load API contract only if the task crosses that boundary.\n\nThis reduces cost and improves attention."
        },
        {
          "title": "Automation with Skills",
          "body": "### Anatomy of a skill\n\nA skill is a reusable workflow. A strong skill definition includes:\n\n- name and trigger conditions;\n- inputs and assumptions;\n- exact procedure;\n- required tools/resources;\n- output format;\n- validation criteria;\n- escalation/failure behavior;\n- examples and counterexamples.\n\nA skill is not a macro prompt. It is operational knowledge encoded for repeated use.\n\n### When skills pay off\n\nCreate skills for repeated work such as:\n\n- triaging logs;\n- generating release notes;\n- running a migration checklist;\n- validating a PR against project rules;\n- creating architecture diagrams;\n- updating API contracts;\n- reproducing bugs.\n\nDo not create skills for one-off work. Skill explosion creates maintenance burden: overlapping instructions, outdated workflows, and unclear precedence.\n\n### Composability\n\nSkills can call other skills when the workflow is stable. Example:\n\n```text\n/ship-feature\n  → /inspect-repo-rules\n  → /implement-with-tests\n  → /validate-browser\n  → /prepare-pr\n```\n\nComposition should be explicit. Hidden skill chains make debugging and cost attribution difficult."
        },
        {
          "title": "MCPs, CLIs, and Agentic Tooling",
          "body": "### What MCP solves\n\nBefore MCP, every tool integration had bespoke glue. MCP standardizes capability exposure through servers that provide tools, resources, and prompts. This makes integrations more portable across AI hosts.\n\nMCP does not automatically make data safe, concise, reliable, or authorized. Those are still integration responsibilities.\n\n### MCP adoption checklist\n\nBefore installing a server, ask:\n\n- What decision or action does this enable?\n- Is the output concise and machine-usable?\n- Can permissions be scoped?\n- Can secrets be kept out of context?\n- What is the token cost of typical responses?\n- Is a CLI or direct API simpler?\n- Can output be validated?\n- What happens when the server is unavailable?\n\n### Browser automation and visual verification\n\nBrowser automation lets an agent inspect rendered output, screenshots, console errors, and user flows. This closes the gap between “code compiles” and “UI works.”\n\nSelf-correcting chain:\n\n```text\nbuild → launch → screenshot → compare against intent\n  → inspect console/DOM → fix → rebuild → verify\n```\n\nThis is powerful because evidence returns to the agent without human transcription.\n\n### Hooks\n\nHooks are deterministic lifecycle automation. Examples:\n\n- block dangerous commands;\n- run formatter after edits;\n- run tests before stop;\n- capture notification when a subagent finishes;\n- validate that required files were updated;\n- create evidence artifacts for review.\n\nHooks are part of the control plane. They should be small, observable, fast, and version-controlled."
        },
        {
          "title": "Parallel Development and Multi-Agent Work",
          "body": "### Why parallelize\n\nParallel agents can reduce wall-clock time when work decomposes cleanly. Good parallel tasks have:\n\n- independent files/modules;\n- clear contracts;\n- separate verification commands;\n- low coupling;\n- explicit ownership.\n\nBad parallel tasks share mutable architecture decisions or require constant negotiation.\n\n### Git worktrees\n\nA git worktree is a separate working directory attached to the same repository. It lets agents work concurrently without overwriting each other.\n\nOperational rules:\n\n1. One worktree per isolated task.\n2. Shared API/contract defined before parallel implementation.\n3. Frequent small commits.\n4. Merge integration branch early.\n5. Validate merged result, not just individual branches.\n\n### Subagents vs agent teams\n\n| Pattern | Strength | Cost/risk |\n|---|---|---|\n| Subagents | centralized control, focused delegation | parent context can still bottleneck |\n| Separate instances | strong isolation, independent context | harder coordination and merging |\n| Agent teams | specialization and parallelism | communication cost, duplicated work, review burden |\n\nChoose based on coordination cost, not novelty.\n\n### Notification and completion flow\n\nParallel agent systems need explicit completion signals:\n\n- task owner;\n- status;\n- produced artifact/branch;\n- validation evidence;\n- unresolved risk;\n- next integrator action.\n\nWithout this, the human becomes a manual message bus."
        },
        {
          "title": "The Five Pillars of Agentic Engineering",
          "body": "The public ByteByteGo outline introduces the framework but does not enumerate concise pillar names. Secondary summaries describe five interacting pillars: **context engineering, agentic validation, agentic tooling, agentic codebases, and compound engineering**. Treat this as a practical audit model rather than a rigid standard.\n\n### 1. Context engineering\n\nThe agent must receive the right facts at the right time. Symptoms of failure: repeated questions, invented commands, stale assumptions, architecture violations.\n\nImprovements: concise project rules, memory, architecture maps, lazy loading, clean examples.\n\n### 2. Agentic validation\n\nThe agent must be able to verify its work. Symptoms: “done” claims without evidence, manual error pasting, flaky tests ignored, UI regressions discovered by humans.\n\nImprovements: fast deterministic tests, lint/typecheck/build, browser validation, hooks, clear acceptance checks.\n\n### 3. Agentic tooling\n\nThe agent needs safe, useful tools. Symptoms: oversized outputs, missing APIs, repetitive copy/paste, dangerous shell access, no way to inspect external systems.\n\nImprovements: scoped MCP servers, CLIs, structured outputs, permission boundaries, audit logs.\n\n### 4. Agentic codebase\n\nThe repository itself must be legible to agents. Symptoms: contradictory patterns, hidden conventions, unclear module ownership, missing docs, slow tests.\n\nImprovements: consistent architecture, discoverable commands, examples, ADRs, strong typing, small modules.\n\n### 5. Compound engineering\n\nEvery task should make the next task easier. Symptoms: same corrections repeated, no reusable skills, no memory update, review comments not converted into rules.\n\nImprovements: turn postmortems into tests, review comments into rules, repeated workflows into skills, and recurring context into curated memory."
        },
        {
          "title": "Scaling Challenges and Controls",
          "body": "| Challenge | Symptom | Control |\n|---|---|---|\n| Context bloat | agent loses important constraints | compaction, lazy loading, memory hygiene |\n| Skill explosion | overlapping/outdated workflows | ownership, inventory, retirement criteria |\n| Review bottleneck | PRs pile up | smaller diffs, automated evidence, review checklist |\n| Friction points | human repeatedly bridges tools | hooks, APIs, MCP/CLI automation |\n| Evaluation gaps | no proof agent output improved | task benchmarks, regression tests, telemetry |\n| Human bottleneck | every action waits for you | delegate verification, not accountability |\n\n### Designing harnesses to eliminate friction\n\nA harness is more than tests. It is the complete environment that lets an agent know whether work is correct:\n\n- deterministic setup;\n- seed data/fixtures;\n- fast test pyramid;\n- lint/type/build commands;\n- browser/screenshot checks;\n- contract tests;\n- security scanning;\n- pre-stop validation hooks.\n\n### Capstone mental model\n\nA production-grade agentic workflow looks like this:\n\n1. Human writes a scoped implementation brief.\n2. Agent loads rules and relevant context.\n3. Agent plans and receives permission.\n4. Work is isolated in a branch/worktree.\n5. Hooks enforce formatting and validation.\n6. Browser/API evidence confirms behavior.\n7. Human reviews a concise diff with evidence.\n8. Lessons become rules, tests, or skills."
        }
      ],
      "references": [
        {
          "label": "Anthropic, *Claude Code overview*",
          "url": "https://docs.anthropic.com/en/docs/claude-code/overview"
        },
        {
          "label": "ByteByteGo Live public outline",
          "url": "https://live.bytebytego.com/courses/claude-code"
        },
        {
          "label": "Anthropic, *Claude Code memory*",
          "url": "https://docs.anthropic.com/en/docs/claude-code/memory"
        },
        {
          "label": "Anthropic prompt engineering/context guidance",
          "url": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview"
        },
        {
          "label": "Anthropic, *Claude Code skills*",
          "url": "https://docs.anthropic.com/en/docs/claude-code/skills"
        },
        {
          "label": "Model Context Protocol",
          "url": "https://modelcontextprotocol.io/"
        },
        {
          "label": "Anthropic, *Claude Code MCP*",
          "url": "https://docs.anthropic.com/en/docs/claude-code/mcp"
        },
        {
          "label": "Anthropic, *Claude Code hooks*",
          "url": "https://docs.anthropic.com/en/docs/claude-code/hooks"
        },
        {
          "label": "Anthropic, *Claude Code settings and permissions*",
          "url": "https://docs.anthropic.com/en/docs/claude-code/settings"
        },
        {
          "label": "Anthropic, *Claude Code subagents*",
          "url": "https://docs.anthropic.com/en/docs/claude-code/sub-agents"
        },
        {
          "label": "Git worktree documentation",
          "url": "https://git-scm.com/docs/git-worktree"
        },
        {
          "label": "Sangam Pandey, *The Five Pillars of Agentic Engineering*",
          "url": "https://sangampandey.info/blog/agentic-engineering-five-pillars"
        },
        {
          "label": "Anthropic, *Building effective agents*",
          "url": "https://www.anthropic.com/engineering/building-effective-agents"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Agentic Engineering with Claude Code visual model",
          "diagram": "../diagrams/agentic-engineering-loop.html",
          "nodes": [
            {
              "id": "engineer",
              "label": "Engineer",
              "sublabel": "intent, constraints, review",
              "explanation": "The human defines goals, non-goals, architecture constraints, risk boundaries, and final acceptance.",
              "type": "external"
            },
            {
              "id": "brief",
              "label": "Scoped Brief",
              "sublabel": "goal + files + validation",
              "explanation": "Good tasks are small, independently verifiable, and explicit about ownership, contracts, commands, and rollback conditions.",
              "type": "frontend"
            },
            {
              "id": "memory",
              "label": "Curated Memory",
              "sublabel": "rules, decisions, second brain",
              "explanation": "Persistent memory contains project truth, decisions, commands, and lessons. It is curated and lazy-loaded, not a transcript dump.",
              "type": "database"
            },
            {
              "id": "agent",
              "label": "Coding Agent",
              "sublabel": "gather → act → verify",
              "explanation": "The agent gathers repository evidence, plans a bounded step, acts through tools, observes results, and verifies before stopping.",
              "type": "backend"
            },
            {
              "id": "permissions",
              "label": "Permission Gate",
              "sublabel": "read, edit, execute, approve",
              "explanation": "Permissions restrict autonomy. High-risk commands and external side effects require approval or are blocked.",
              "type": "security"
            },
            {
              "id": "tools",
              "label": "Agentic Tools",
              "sublabel": "shell, browser, MCP, CLIs",
              "explanation": "Tools expose structured capabilities. Tool output must be concise, authorized, validated, and cost-aware.",
              "type": "messagebus"
            },
            {
              "id": "repo",
              "label": "Repository + Worktree",
              "sublabel": "isolated reviewable diff",
              "explanation": "Worktrees isolate parallel changes. The output is a reviewable diff, not an opaque chat transcript.",
              "type": "database"
            },
            {
              "id": "hooks",
              "label": "Hooks + Harness",
              "sublabel": "tests, lint, build, browser checks",
              "explanation": "Hooks and validation harnesses automate feedback so the agent can self-correct without a human manually pasting errors.",
              "type": "security"
            },
            {
              "id": "evidence",
              "label": "Validation Evidence",
              "sublabel": "logs, screenshots, traces, tests",
              "explanation": "Evidence proves behavior: test output, console logs, screenshots, API responses, and build results.",
              "type": "cloud"
            },
            {
              "id": "review",
              "label": "PR Review",
              "sublabel": "small diff + risk + evidence",
              "explanation": "Human review remains accountable. Small scoped diffs and attached evidence reduce the review bottleneck.",
              "type": "frontend"
            },
            {
              "id": "compound",
              "label": "Compound Improvement",
              "sublabel": "new rules, tests, skills",
              "explanation": "Every completed task should improve future work through better rules, tests, skills, memory, or harness automation.",
              "type": "backend"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "engineer",
          "label": "Engineer",
          "sublabel": "intent, constraints, review",
          "explanation": "The human defines goals, non-goals, architecture constraints, risk boundaries, and final acceptance.",
          "type": "external"
        },
        {
          "id": "brief",
          "label": "Scoped Brief",
          "sublabel": "goal + files + validation",
          "explanation": "Good tasks are small, independently verifiable, and explicit about ownership, contracts, commands, and rollback conditions.",
          "type": "frontend"
        },
        {
          "id": "memory",
          "label": "Curated Memory",
          "sublabel": "rules, decisions, second brain",
          "explanation": "Persistent memory contains project truth, decisions, commands, and lessons. It is curated and lazy-loaded, not a transcript dump.",
          "type": "database"
        },
        {
          "id": "agent",
          "label": "Coding Agent",
          "sublabel": "gather → act → verify",
          "explanation": "The agent gathers repository evidence, plans a bounded step, acts through tools, observes results, and verifies before stopping.",
          "type": "backend"
        },
        {
          "id": "permissions",
          "label": "Permission Gate",
          "sublabel": "read, edit, execute, approve",
          "explanation": "Permissions restrict autonomy. High-risk commands and external side effects require approval or are blocked.",
          "type": "security"
        },
        {
          "id": "tools",
          "label": "Agentic Tools",
          "sublabel": "shell, browser, MCP, CLIs",
          "explanation": "Tools expose structured capabilities. Tool output must be concise, authorized, validated, and cost-aware.",
          "type": "messagebus"
        },
        {
          "id": "repo",
          "label": "Repository + Worktree",
          "sublabel": "isolated reviewable diff",
          "explanation": "Worktrees isolate parallel changes. The output is a reviewable diff, not an opaque chat transcript.",
          "type": "database"
        },
        {
          "id": "hooks",
          "label": "Hooks + Harness",
          "sublabel": "tests, lint, build, browser checks",
          "explanation": "Hooks and validation harnesses automate feedback so the agent can self-correct without a human manually pasting errors.",
          "type": "security"
        },
        {
          "id": "evidence",
          "label": "Validation Evidence",
          "sublabel": "logs, screenshots, traces, tests",
          "explanation": "Evidence proves behavior: test output, console logs, screenshots, API responses, and build results.",
          "type": "cloud"
        },
        {
          "id": "review",
          "label": "PR Review",
          "sublabel": "small diff + risk + evidence",
          "explanation": "Human review remains accountable. Small scoped diffs and attached evidence reduce the review bottleneck.",
          "type": "frontend"
        },
        {
          "id": "compound",
          "label": "Compound Improvement",
          "sublabel": "new rules, tests, skills",
          "explanation": "Every completed task should improve future work through better rules, tests, skills, memory, or harness automation.",
          "type": "backend"
        }
      ]
    },
    {
      "id": "ai-product-engineering-youtube",
      "title": "AI Product Engineering: YouTube",
      "category": "ai",
      "summary": "AI-assisted product decomposition, full-stack implementation, media pipelines, and verification.",
      "sourcePath": "../ai/ai-product-engineering-youtube.md",
      "diagram": "../diagrams/ai-video-product-architecture.html",
      "questions": [
        {
          "category": "General",
          "question": "How would you scope a YouTube clone MVP?",
          "answer": "Start with a small set of surfaces: home feed, watch page, channel page, search, upload, and basic auth. Defer ads, live streaming, full recommendations, monetization, and large-scale transcoding.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/youtube-ai"
            },
            {
              "label": "Next.js documentation",
              "url": "https://nextjs.org/docs"
            }
          ],
          "focus": "users"
        },
        {
          "category": "General",
          "question": "Why use Next.js/React for this MVP?",
          "answer": "They provide fast product iteration, server/client rendering options, a large ecosystem, and straightforward deployment. Real YouTube uses different internal systems, but the MVP optimizes learning and shipping speed.",
          "references": [
            {
              "label": "Next.js documentation",
              "url": "https://nextjs.org/docs"
            },
            {
              "label": "Vercel documentation",
              "url": "https://vercel.com/docs"
            }
          ],
          "focus": "web"
        },
        {
          "category": "General",
          "question": "How decompose work for AI coding agents?",
          "answer": "Create small, independently verifiable tasks with explicit acceptance criteria, file ownership, and validation commands. Each task should produce a reviewable diff and a runnable check.",
          "references": [
            {
              "label": "Anthropic, *Building effective agents*",
              "url": "https://www.anthropic.com/engineering/building-effective-agents"
            },
            {
              "label": "Anthropic Claude Code overview",
              "url": "https://docs.anthropic.com/en/docs/claude-code/overview"
            }
          ],
          "focus": "auth"
        },
        {
          "category": "General",
          "question": "What is the AI-assisted implementation loop?",
          "answer": "Plan → implement → run → inspect diff/behavior → fix or rollback → commit. Every successful increment is captured in git so recovery is cheap.",
          "references": [
            {
              "label": "Anthropic, *Building effective agents*",
              "url": "https://www.anthropic.com/engineering/building-effective-agents"
            },
            {
              "label": "Anthropic Claude Code overview",
              "url": "https://docs.anthropic.com/en/docs/claude-code/overview"
            }
          ],
          "focus": "generation"
        },
        {
          "category": "General",
          "question": "Rollback vs fix forward?",
          "answer": "Roll back when the current direction corrupts architecture or debugging cost exceeds restart cost; fix forward when the defect is localized and evidence shows a clear repair path.",
          "references": [
            {
              "label": "Anthropic, *Building effective agents*",
              "url": "https://www.anthropic.com/engineering/building-effective-agents"
            }
          ],
          "focus": "upload"
        },
        {
          "category": "General",
          "question": "Why Postgres for the product database?",
          "answer": "It supports relational modeling, transactions, JSON, full-text search, extensions, and pgvector for embeddings—useful for an MVP that wants fewer moving parts.",
          "references": [
            {
              "label": "PostgreSQL documentation",
              "url": "https://www.postgresql.org/docs/"
            },
            {
              "label": "pgvector repository",
              "url": "https://github.com/pgvector/pgvector"
            }
          ],
          "focus": "search"
        },
        {
          "category": "General",
          "question": "Prisma vs Drizzle vs Kysely vs TypeORM?",
          "answer": "They differ in typing, schema ownership, migration workflow, abstraction level, and operational transparency. The interview answer should justify trade-offs rather than name a default.",
          "references": [
            {
              "label": "Prisma documentation",
              "url": "https://www.prisma.io/docs"
            },
            {
              "label": "Drizzle ORM documentation",
              "url": "https://orm.drizzle.team/docs/overview"
            }
          ],
          "focus": "auth"
        },
        {
          "category": "General",
          "question": "What belongs in a video data model?",
          "answer": "Users, channels, videos, media assets, upload status, visibility, thumbnails, durations, view events, likes, subscriptions, comments, and embedding vectors. Keep generated pipeline state separate from published content state.",
          "references": [
            {
              "label": "PostgreSQL documentation",
              "url": "https://www.postgresql.org/docs/"
            },
            {
              "label": "pgvector repository",
              "url": "https://github.com/pgvector/pgvector"
            }
          ],
          "focus": "generation"
        },
        {
          "category": "General",
          "question": "Why separate user and channel?",
          "answer": "A user is an identity; a channel is a public content-owning surface. Separating them supports multiple channels per user and cleaner authorization/branding semantics.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/youtube-ai"
            },
            {
              "label": "Next.js documentation",
              "url": "https://nextjs.org/docs"
            }
          ],
          "focus": "auth"
        },
        {
          "category": "General",
          "question": "What is the generated content pipeline?",
          "answer": "Use an LLM to plan concepts, generate consistent keyframes/images, generate or assemble video, store artifacts, write metadata, then index embeddings for discovery. Every artifact needs cost, provenance, and status tracking.",
          "references": [
            {
              "label": "OpenRouter documentation",
              "url": "https://openrouter.ai/docs"
            },
            {
              "label": "Cloudflare Stream documentation",
              "url": "https://developers.cloudflare.com/stream/"
            }
          ],
          "focus": "generation"
        },
        {
          "category": "General",
          "question": "Why use multimodal embeddings?",
          "answer": "They place text, images, and sometimes video-related representations in a shared vector space, enabling semantic search and related-content retrieval across modalities.",
          "references": [
            {
              "label": "Radford et al., *Learning Transferable Visual Models From Natural Language Supervision* (CLIP)",
              "url": "https://arxiv.org/abs/2103.00020"
            },
            {
              "label": "Cohere embeddings documentation",
              "url": "https://docs.cohere.com/docs/embeddings"
            }
          ],
          "focus": "embeddings"
        },
        {
          "category": "General",
          "question": "What is pgvector?",
          "answer": "A PostgreSQL extension that adds vector storage and similarity search, allowing embeddings to live beside relational metadata in an MVP.",
          "references": [
            {
              "label": "pgvector repository",
              "url": "https://github.com/pgvector/pgvector"
            }
          ],
          "focus": "db"
        },
        {
          "category": "General",
          "question": "How implement search with embeddings?",
          "answer": "Embed the query at request time, perform nearest-neighbor search over indexed content vectors, join results to metadata/permissions, rank or blend with lexical signals, and return explainable results.",
          "references": [
            {
              "label": "pgvector repository",
              "url": "https://github.com/pgvector/pgvector"
            },
            {
              "label": "Radford et al., *Learning Transferable Visual Models From Natural Language Supervision* (CLIP)",
              "url": "https://arxiv.org/abs/2103.00020"
            }
          ],
          "focus": "search"
        },
        {
          "category": "General",
          "question": "How implement related videos?",
          "answer": "Use a video's embedding or aggregated multimodal representation to find nearest neighbors, then mix in freshness, channel diversity, popularity, and user signals. Pure nearest neighbors are only a baseline.",
          "references": [
            {
              "label": "pgvector repository",
              "url": "https://github.com/pgvector/pgvector"
            },
            {
              "label": "Covington et al., *Deep Neural Networks for YouTube Recommendations*",
              "url": "https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/"
            }
          ],
          "focus": "search"
        },
        {
          "category": "General",
          "question": "Why are real recommenders different?",
          "answer": "Production recommenders use multi-stage retrieval/ranking, user history, contextual features, exploration, feedback loops, and explicit objectives—not just static nearest neighbors.",
          "references": [
            {
              "label": "Covington et al., *Deep Neural Networks for YouTube Recommendations*",
              "url": "https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/"
            },
            {
              "label": "Google Cloud architecture center, recommendation systems overview",
              "url": "https://docs.cloud.google.com/architecture/genai-product-recommendations"
            }
          ],
          "focus": "db"
        },
        {
          "category": "General",
          "question": "How use likes as recommendation signals?",
          "answer": "Aggregate embeddings of liked videos into a user taste vector or cluster profile, then retrieve nearby candidates. This is a simple personalization baseline but vulnerable to sparse and noisy signals.",
          "references": [
            {
              "label": "Covington et al., *Deep Neural Networks for YouTube Recommendations*",
              "url": "https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/"
            },
            {
              "label": "Google Cloud architecture center, recommendation systems overview",
              "url": "https://docs.cloud.google.com/architecture/genai-product-recommendations"
            }
          ],
          "focus": "search"
        },
        {
          "category": "General",
          "question": "Why use a CDN for media?",
          "answer": "Media objects are large and latency-sensitive. A CDN caches them near users, reduces origin bandwidth, and improves startup time. Video-specific services may also handle packaging/streaming.",
          "references": [
            {
              "label": "Cloudflare CDN documentation",
              "url": "https://developers.cloudflare.com/cache/"
            },
            {
              "label": "AWS CloudFront documentation",
              "url": "https://docs.aws.amazon.com/cloudfront/"
            }
          ],
          "focus": "storage"
        },
        {
          "category": "General",
          "question": "What is the upload pipeline?",
          "answer": "Authenticated upload → virus/content validation → object storage → metadata row → processing/transcoding/package → thumbnails → publish/index → CDN invalidation or cache population.",
          "references": [
            {
              "label": "Cloudflare CDN documentation",
              "url": "https://developers.cloudflare.com/cache/"
            },
            {
              "label": "AWS CloudFront documentation",
              "url": "https://docs.aws.amazon.com/cloudfront/"
            }
          ],
          "focus": "upload"
        },
        {
          "category": "General",
          "question": "Why deploy MVPs on Vercel?",
          "answer": "It provides git-connected deployment, environment management, previews, and low operational overhead for Next.js. Alternatives may be better for custom networking, long-running jobs, or cost/control at scale.",
          "references": [
            {
              "label": "Vercel documentation",
              "url": "https://vercel.com/docs"
            },
            {
              "label": "Next.js deployment documentation",
              "url": "https://nextjs.org/docs/app/building-your-application/deploying"
            }
          ],
          "focus": "web"
        },
        {
          "category": "General",
          "question": "How test AI-built features?",
          "answer": "Combine unit tests, integration tests, contract tests, and browser-driven end-to-end checks. AI-driven Playwright testing can generate or maintain tests, but assertions must still encode real acceptance criteria.",
          "references": [
            {
              "label": "Playwright documentation",
              "url": "https://playwright.dev/docs/intro"
            },
            {
              "label": "OpenTelemetry documentation",
              "url": "https://opentelemetry.io/docs/"
            }
          ],
          "focus": "tests"
        },
        {
          "category": "General",
          "question": "What production features are missing from a clone?",
          "answer": "Large-scale transcoding, content moderation, copyright systems, ads/monetization, abuse detection, notifications, live streaming, sophisticated recommendations, multi-region resilience, and deep analytics.",
          "references": [
            {
              "label": "ByteByteGo Live public outline",
              "url": "https://live.bytebytego.com/courses/youtube-ai"
            },
            {
              "label": "Google Cloud architecture center, recommendation systems overview",
              "url": "https://docs.cloud.google.com/architecture/genai-product-recommendations"
            }
          ],
          "focus": "analytics"
        },
        {
          "category": "General",
          "question": "How track watch time?",
          "answer": "Emit heartbeat/progress events from the player, batch them client-side, ingest asynchronously, validate session/user/video, and aggregate in an analytics store or dashboard.",
          "references": [
            {
              "label": "Google Cloud architecture center, recommendation systems overview",
              "url": "https://docs.cloud.google.com/architecture/genai-product-recommendations"
            },
            {
              "label": "OpenTelemetry documentation",
              "url": "https://opentelemetry.io/docs/"
            }
          ],
          "focus": "analytics"
        }
      ],
      "sections": [
        {
          "title": "YouTube Architecture and Product Decomposition",
          "body": "### Core surfaces\n\nA YouTube-like product is not one page. It is a set of connected surfaces:\n\n- **Home feed**: discovery and personalization.\n- **Watch page**: player, metadata, actions, comments, related videos.\n- **Channel page**: identity, videos, subscriptions.\n- **Search**: query input, filters, ranked results.\n- **Shorts feed**: vertical, fast-swipe consumption.\n- **Subscriptions**: followed-channel inventory.\n- **Upload/admin**: creator and operational workflows.\n\nA good MVP chooses a thin vertical slice through these surfaces. “Build YouTube” is not a task; “render a watch page from database-backed video metadata” is.\n\n### Watch page deep dive\n\nThe watch page usually contains:\n\n- video player and adaptive media URL;\n- title, channel, description, timestamps;\n- like/subscribe/share actions;\n- comments or placeholder;\n- related-video sidebar;\n- view/watch-time instrumentation;\n- error and loading states.\n\nThis one page touches almost every system: database, CDN, auth, embeddings/recommendations, analytics, and frontend state.\n\n### Real YouTube vs MVP\n\nReal YouTube operates at extreme scale with specialized internal infrastructure, video processing graphs, advanced recommendation systems, abuse defenses, global delivery, and product surfaces built by many teams. The MVP does not reproduce that. It teaches system decomposition, data flow, AI-assisted development, embeddings, and deployment.\n\nDo not claim React is “how YouTube is built.” The course outline explicitly contrasts the MVP with real YouTube systems such as InnerTube and Polymer."
        },
        {
          "title": "AI-Assisted Coding Foundations",
          "body": "### Task decomposition for agents\n\nGood agent tasks are:\n\n- small enough to verify quickly;\n- explicit about files and interfaces;\n- constrained by existing conventions;\n- testable through a command or browser check;\n- independently committable.\n\nBad task:\n\n> Build the whole YouTube clone.\n\nGood task:\n\n> Implement `/watch/[id]` so it loads a published video by ID, renders title/channel/description, plays the CDN URL, records a mock progress heartbeat, and passes `npm run test:watch`.\n\n### Planning inside vs outside the coding tool\n\nUse external reasoning for broad product decomposition and trade-off exploration. Use the coding tool's plan/execute loop for repository-aware implementation. The important control is a written contract before editing:\n\n- goal;\n- non-goals;\n- API/data contract;\n- affected files;\n- validation commands;\n- rollback condition.\n\n### Ensemble opinions and verification\n\nAsking multiple models for design opinions can expose blind spots, but consensus is not evidence. Verification comes from running the system, reading diffs, checking tests, and inspecting browser behavior.\n\n### Failure recovery\n\nRules:\n\n1. Commit every verified increment.\n2. Treat uncommitted chaos as disposable.\n3. Roll back when architecture drifts or the diff becomes unreadable.\n4. Fix forward when the failure is localized and the evidence is clear.\n5. Convert every failure into a rule, test, or checklist item.\n\n### Framework choice\n\nThe public course outline frames framework selection with four questions. A practical version:\n\n1. Does the framework fit the product's rendering and interaction model?\n2. Does the team/agent ecosystem know it well?\n3. Does it reduce operational complexity for the target deployment?\n4. Will it survive the next product iteration without forcing a rewrite?\n\nReact + Next.js is a reasonable MVP choice because of ecosystem, deployment, and velocity—not because it is universally correct."
        },
        {
          "title": "Database, Generated Data, and Authentication",
          "body": "### From static to dynamic\n\nStatic mockups are useful for layout. The transition to a real product requires:\n\n- schema design;\n- migrations;\n- seed data;\n- server data access;\n- loading/error states;\n- admin CRUD;\n- authentication and authorization.\n\n### Simplified schema\n\n```sql\nusers(id, email, password_hash, created_at)\nchannels(id, user_id, handle, name, description, created_at)\nvideos(id, channel_id, title, description, status, duration_seconds,\n       media_url, thumbnail_url, visibility, published_at)\nvideo_embeddings(video_id, embedding vector, model, updated_at)\nlikes(user_id, video_id, created_at)\nsubscriptions(user_id, channel_id, created_at)\nwatch_events(id, user_id, video_id, position_seconds, created_at)\n```\n\nInterview nuance: generated assets need status and provenance. A video may be `draft`, `processing`, `published`, `failed`, or `blocked`.\n\n### ORM trade-offs\n\n| Tool | Typical strength | Trade-off |\n|---|---|---|\n| Prisma | schema-first, migrations, generated client | abstraction can hide SQL/runtime behavior |\n| Drizzle | TypeScript-first, SQL-close, lightweight | smaller ecosystem than older ORMs |\n| Kysely | type-safe SQL builder | more manual schema/migration work |\n| TypeORM | mature, decorator/entity style | complexity and runtime abstraction |\n\nChoose based on team preference, type safety, migration discipline, transparency, and operational debugging.\n\n### Generated content pipeline\n\n```mermaid\nflowchart TD\n    Brief[Content brief] --> Plan[LLM plan: titles, personas, scenes]\n    Plan --> Key[Consistent keyframe/base image]\n    Key --> Edit[Image edits / variations]\n    Edit --> Video[Video generation or assembly]\n    Video --> Store[Object storage + CDN]\n    Store --> Meta[Postgres metadata]\n    Meta --> Embed[Embeddings index]\n    Embed --> Discover[Search / feed / related]\n```\n\nCost ladder:\n\n1. text-only metadata generation;\n2. image generation;\n3. video generation;\n4. human review/editing;\n5. storage and delivery.\n\nEvery generation job should record model, prompt/configuration, cost, seed/version where available, output artifact, and status.\n\n### Authentication and upload\n\nStart with email/password or a managed auth library. Extend later to OAuth providers or magic links. Security basics:\n\n- hash passwords with a modern password hashing function;\n- use secure cookies/session handling;\n- enforce authorization server-side;\n- validate file type/size;\n- separate upload initiation from publish authorization;\n- scan or moderate content before public release where needed.\n\nUpload flow:\n\n```mermaid\nsequenceDiagram\n    participant U as Creator\n    participant W as Web app\n    participant S as Storage/CDN\n    participant D as Postgres\n    participant P as Processing worker\n    U->>W: select video + metadata\n    W->>S: upload asset\n    W->>D: create video row (status=processing)\n    D->>P: enqueue processing\n    P->>S: package/transcode/thumbnail\n    P->>D: update assets + status=published\n    W->>U: show published video\n```"
        },
        {
          "title": "Search, Related Videos, and Embeddings",
          "body": "### Discovery modalities\n\n- text query → video;\n- video → related videos;\n- user taste → candidate videos;\n- image/frame → visually similar content;\n- multimodal query → mixed media retrieval.\n\nThe MVP can start with text/video embeddings and expand.\n\n### Embedding types\n\n- **Text embeddings** represent titles, descriptions, queries.\n- **Image embeddings** represent thumbnails/keyframes.\n- **Video embeddings** represent temporal visual content, often expensive and complex.\n- **Multimodal embeddings** map multiple modalities into a shared space for cross-modal search.\n\nCLIP is a foundational image-text contrastive model. Newer multimodal embedding models may improve quality or coverage, but model choice should be evaluated on your corpus and queries.\n\n### Why pgvector for the MVP\n\npgvector lets the team store embeddings in PostgreSQL and query them with SQL. Benefits:\n\n- one operational system for metadata and vectors;\n- joins with permissions/status/channel data;\n- transactions and backups;\n- simpler architecture.\n\nLimitations appear at very large scale, high QPS, or specialized indexing requirements. Dedicated vector databases may then be justified.\n\n### Search implementation\n\n1. Generate embeddings offline for titles/descriptions/thumbnails.\n2. Store vector, model name, dimension, version.\n3. Embed the query at request time.\n4. Search nearest neighbors filtered by visibility/permissions.\n5. Blend or compare with lexical search.\n6. Rank with freshness/popularity/user signals if available.\n7. Log clicks and downstream watch time.\n\nPseudo-SQL:\n\n```sql\nSELECT v.id, v.title, v.thumbnail_url,\n       e.embedding <=> $1 AS distance\nFROM video_embeddings e\nJOIN videos v ON v.id = e.video_id\nWHERE v.status = 'published' AND v.visibility = 'public'\nORDER BY e.embedding <=> $1\nLIMIT 20;\n```\n\nExact operator and index configuration depend on pgvector version and distance type.\n\n### Related videos\n\nBaseline: nearest neighbors of the current video embedding. Improvements:\n\n- exclude same video and duplicates;\n- diversify by channel/topic;\n- blend popularity and freshness;\n- use user watch/like history;\n- filter low-quality or unsafe content;\n- cache candidate sets.\n\n### Real recommender systems\n\nProduction recommenders often use:\n\n1. candidate generation from multiple sources;\n2. feature-rich ranking models;\n3. contextual re-ranking for diversity/exploration;\n4. feedback loops based on impressions, clicks, watch time, satisfaction;\n5. safety and policy constraints.\n\nNearest-neighbor retrieval is a useful educational baseline, not a full recommender."
        },
        {
          "title": "Deploy, Polish, and Real-World Workflows",
          "body": "### Shipping to production\n\nVercel deployment flow:\n\n1. Connect repository.\n2. Configure environment variables/secrets.\n3. Deploy preview branches automatically.\n4. Promote production through main branch or configured flow.\n5. Monitor logs, analytics, errors, performance.\n\nVercel is attractive for Next.js because deployment is integrated. Long-running workers, large media processing, custom networking, or cost-sensitive high-volume workloads may need separate infrastructure.\n\n### Team workflows with AI\n\nThe course outline mentions Linear + MCP, Slack tasks, cloud agents, and Devin-style workflows. Generalize carefully:\n\n- tickets become scoped implementation briefs;\n- agents read tickets through controlled integrations;\n- branches/PRs link back to tickets;\n- validation evidence is attached;\n- humans review and prioritize.\n\nThe important concept is work orchestration, not a specific vendor.\n\n### Watch-time tracking\n\nClient sends heartbeat events:\n\n```json\n{\n  \"video_id\": \"v_123\",\n  \"position_seconds\": 42,\n  \"session_id\": \"s_abc\",\n  \"event\": \"progress\",\n  \"ts\": \"2026-11-27T12:00:00Z\"\n}\n```\n\nBackend considerations:\n\n- batch events to reduce request volume;\n- authenticate but tolerate anonymous sessions if product allows;\n- deduplicate retries;\n- validate monotonic position within reason;\n- asynchronously aggregate;\n- separate raw events from reporting tables.\n\n### Admin dashboards\n\nUseful operational views:\n\n- uploads by status;\n- failed generation/processing jobs;\n- watch-time aggregates;\n- search queries with no results;\n- cost per generated asset;\n- moderation queue;\n- user/channel management.\n\n### AI-driven testing\n\nPlaywright can validate browser behavior. AI can help generate test cases, selectors, or reproduce user flows, but tests still need deterministic assertions:\n\n- page renders expected data;\n- upload creates correct status;\n- search returns indexed content;\n- watch event is emitted;\n- unauthorized users cannot access admin actions.\n\nAI-generated tests that merely mirror the implementation are weak tests.\n\n### Advanced topics and missing pieces\n\nA serious YouTube-scale design would add:\n\n- distributed transcoding and packaging;\n- adaptive bitrate streaming;\n- content moderation and copyright enforcement;\n- abuse/spam detection;\n- notification systems;\n- analytics pipelines;\n- ads/monetization;\n- multi-region storage/delivery;\n- large-scale recommendation feedback loops;\n- incident response and cost governance."
        }
      ],
      "references": [
        {
          "label": "ByteByteGo Live public outline",
          "url": "https://live.bytebytego.com/courses/youtube-ai"
        },
        {
          "label": "Next.js documentation",
          "url": "https://nextjs.org/docs"
        },
        {
          "label": "Vercel documentation",
          "url": "https://vercel.com/docs"
        },
        {
          "label": "Anthropic, *Building effective agents*",
          "url": "https://www.anthropic.com/engineering/building-effective-agents"
        },
        {
          "label": "Anthropic Claude Code overview",
          "url": "https://docs.anthropic.com/en/docs/claude-code/overview"
        },
        {
          "label": "PostgreSQL documentation",
          "url": "https://www.postgresql.org/docs/"
        },
        {
          "label": "pgvector repository",
          "url": "https://github.com/pgvector/pgvector"
        },
        {
          "label": "Prisma documentation",
          "url": "https://www.prisma.io/docs"
        },
        {
          "label": "Drizzle ORM documentation",
          "url": "https://orm.drizzle.team/docs/overview"
        },
        {
          "label": "OpenRouter documentation",
          "url": "https://openrouter.ai/docs"
        },
        {
          "label": "Cloudflare Stream documentation",
          "url": "https://developers.cloudflare.com/stream/"
        },
        {
          "label": "Radford et al., *Learning Transferable Visual Models From Natural Language Supervision* (CLIP)",
          "url": "https://arxiv.org/abs/2103.00020"
        },
        {
          "label": "Cohere embeddings documentation",
          "url": "https://docs.cohere.com/docs/embeddings"
        },
        {
          "label": "Covington et al., *Deep Neural Networks for YouTube Recommendations*",
          "url": "https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/"
        },
        {
          "label": "Google Cloud architecture center, recommendation systems overview",
          "url": "https://docs.cloud.google.com/architecture/genai-product-recommendations"
        },
        {
          "label": "Cloudflare CDN documentation",
          "url": "https://developers.cloudflare.com/cache/"
        },
        {
          "label": "AWS CloudFront documentation",
          "url": "https://docs.aws.amazon.com/cloudfront/"
        },
        {
          "label": "Next.js deployment documentation",
          "url": "https://nextjs.org/docs/app/building-your-application/deploying"
        },
        {
          "label": "Playwright documentation",
          "url": "https://playwright.dev/docs/intro"
        },
        {
          "label": "OpenTelemetry documentation",
          "url": "https://opentelemetry.io/docs/"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "AI Product Engineering: YouTube visual model",
          "diagram": "../diagrams/ai-video-product-architecture.html",
          "nodes": [
            {
              "id": "users",
              "label": "Viewers + Creators",
              "sublabel": "watch, upload, search, subscribe",
              "explanation": "Users interact with home, watch, channel, search, shorts, subscriptions, and upload/admin surfaces.",
              "type": "external"
            },
            {
              "id": "web",
              "label": "Next.js Web App",
              "sublabel": "server + client rendering",
              "explanation": "The web app renders product surfaces, calls backend APIs, handles player state, and emits watch events.",
              "type": "frontend"
            },
            {
              "id": "auth",
              "label": "AuthN + AuthZ",
              "sublabel": "sessions, user/channel ownership",
              "explanation": "Authentication identifies users; authorization controls channel ownership, upload, publish, and admin actions.",
              "type": "security"
            },
            {
              "id": "db",
              "label": "PostgreSQL + pgvector",
              "sublabel": "metadata + embeddings",
              "explanation": "Postgres stores users, channels, videos, watch events, likes, subscriptions, and vector embeddings for MVP retrieval.",
              "type": "database"
            },
            {
              "id": "storage",
              "label": "Object Storage + CDN",
              "sublabel": "video, thumbnails, images",
              "explanation": "Large media assets are stored as objects and delivered through a CDN for latency and bandwidth efficiency.",
              "type": "cloud"
            },
            {
              "id": "upload",
              "label": "Upload Pipeline",
              "sublabel": "validation, processing, publish",
              "explanation": "Upload accepts creator media, validates it, creates processing state, stores assets, and publishes metadata after processing.",
              "type": "backend"
            },
            {
              "id": "generation",
              "label": "GenAI Content Pipeline",
              "sublabel": "plan, images, video, provenance",
              "explanation": "The generation pipeline creates concepts, consistent keyframes, media artifacts, cost records, provenance, and publishing metadata.",
              "type": "backend"
            },
            {
              "id": "workers",
              "label": "Async Workers",
              "sublabel": "transcode, thumbnails, indexing",
              "explanation": "Long-running media processing and embedding jobs run asynchronously so user requests remain responsive.",
              "type": "messagebus"
            },
            {
              "id": "embeddings",
              "label": "Embedding Workers",
              "sublabel": "text + image + multimodal vectors",
              "explanation": "Embedding workers vectorize titles, descriptions, thumbnails, and optionally video representations with model version metadata.",
              "type": "backend"
            },
            {
              "id": "search",
              "label": "Search + Related",
              "sublabel": "pgvector ANN + ranking signals",
              "explanation": "Search embeds the query and retrieves nearest neighbors. Related videos use the current video vector plus freshness, popularity, and diversity.",
              "type": "backend"
            },
            {
              "id": "analytics",
              "label": "Watch Analytics",
              "sublabel": "events, aggregation, admin",
              "explanation": "Watch-time events are batched, validated, deduplicated, aggregated, and exposed through operational dashboards.",
              "type": "database"
            },
            {
              "id": "tests",
              "label": "Validation Harness",
              "sublabel": "unit, integration, Playwright",
              "explanation": "Automated tests verify rendering, upload, search, permissions, analytics events, and browser behavior.",
              "type": "security"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "users",
          "label": "Viewers + Creators",
          "sublabel": "watch, upload, search, subscribe",
          "explanation": "Users interact with home, watch, channel, search, shorts, subscriptions, and upload/admin surfaces.",
          "type": "external"
        },
        {
          "id": "web",
          "label": "Next.js Web App",
          "sublabel": "server + client rendering",
          "explanation": "The web app renders product surfaces, calls backend APIs, handles player state, and emits watch events.",
          "type": "frontend"
        },
        {
          "id": "auth",
          "label": "AuthN + AuthZ",
          "sublabel": "sessions, user/channel ownership",
          "explanation": "Authentication identifies users; authorization controls channel ownership, upload, publish, and admin actions.",
          "type": "security"
        },
        {
          "id": "db",
          "label": "PostgreSQL + pgvector",
          "sublabel": "metadata + embeddings",
          "explanation": "Postgres stores users, channels, videos, watch events, likes, subscriptions, and vector embeddings for MVP retrieval.",
          "type": "database"
        },
        {
          "id": "storage",
          "label": "Object Storage + CDN",
          "sublabel": "video, thumbnails, images",
          "explanation": "Large media assets are stored as objects and delivered through a CDN for latency and bandwidth efficiency.",
          "type": "cloud"
        },
        {
          "id": "upload",
          "label": "Upload Pipeline",
          "sublabel": "validation, processing, publish",
          "explanation": "Upload accepts creator media, validates it, creates processing state, stores assets, and publishes metadata after processing.",
          "type": "backend"
        },
        {
          "id": "generation",
          "label": "GenAI Content Pipeline",
          "sublabel": "plan, images, video, provenance",
          "explanation": "The generation pipeline creates concepts, consistent keyframes, media artifacts, cost records, provenance, and publishing metadata.",
          "type": "backend"
        },
        {
          "id": "workers",
          "label": "Async Workers",
          "sublabel": "transcode, thumbnails, indexing",
          "explanation": "Long-running media processing and embedding jobs run asynchronously so user requests remain responsive.",
          "type": "messagebus"
        },
        {
          "id": "embeddings",
          "label": "Embedding Workers",
          "sublabel": "text + image + multimodal vectors",
          "explanation": "Embedding workers vectorize titles, descriptions, thumbnails, and optionally video representations with model version metadata.",
          "type": "backend"
        },
        {
          "id": "search",
          "label": "Search + Related",
          "sublabel": "pgvector ANN + ranking signals",
          "explanation": "Search embeds the query and retrieves nearest neighbors. Related videos use the current video vector plus freshness, popularity, and diversity.",
          "type": "backend"
        },
        {
          "id": "analytics",
          "label": "Watch Analytics",
          "sublabel": "events, aggregation, admin",
          "explanation": "Watch-time events are batched, validated, deduplicated, aggregated, and exposed through operational dashboards.",
          "type": "database"
        },
        {
          "id": "tests",
          "label": "Validation Harness",
          "sublabel": "unit, integration, Playwright",
          "explanation": "Automated tests verify rendering, upload, search, permissions, analytics events, and browser behavior.",
          "type": "security"
        }
      ]
    },
    {
      "id": "food-delivery-technical-interview",
      "title": "Food Delivery Technical Interviews",
      "category": "company",
      "summary": "Evidence-backed backend concepts for iFood, Uber Eats, and DoorDash-style interviews: JVM, data, messaging, distributed systems, cloud, APIs, and production depth.",
      "sourcePath": "../food-delivery-technical-interview.md",
      "diagram": "../diagrams/system-design-lab-food-delivery-platform.html",
      "questions": [
        {
          "category": "Interview evidence",
          "question": "What does public evidence suggest about iFood backend interviews?",
          "answer": "Candidates report variations of recruiter screening, technical depth, coding or HackerRank-style assessment, architecture/system design, and culture fit. Senior loops emphasize justification of trade-offs more than a single correct diagram.",
          "references": [
            {
              "label": "iFood backend interview reports",
              "url": "https://www.glassdoor.com.br/Entrevista/iFood-Backend-Software-Engineer-Perguntas-entrevista-EI_IE1396166.0,5_KO6,31.htm"
            },
            {
              "label": "iFood process synthesis",
              "url": "https://entrevia.app/pt/entrevistas/ifood"
            }
          ],
          "focus": "gateway"
        },
        {
          "category": "Interview evidence",
          "question": "Which topics are explicit in iFood senior backend job posts?",
          "answer": "Public posts emphasize object-oriented and functional programming, automated tests, distributed systems, security, relational and NoSQL databases, data modeling, queues and topics, Java, Kotlin or Rust, AWS, scalability, Linux, infrastructure as code, Kubernetes, Docker, and production analysis.",
          "references": [
            {
              "label": "iFood senior backend job post",
              "url": "https://job-boards.greenhouse.io/ifoodcarreiras/jobs/8892993002"
            }
          ],
          "focus": "gateway"
        },
        {
          "category": "Backend",
          "question": "Java vs Kotlin for high-throughput backend services?",
          "answer": "Both run on the JVM and share the ecosystem. Kotlin reduces boilerplate and gives null-safety plus coroutines; Java has a larger legacy base and explicit syntax. Choose based on team fluency, libraries, latency, memory, and operability rather than language fashion.",
          "references": [
            {
              "label": "iFood Rust and JVM trade-offs",
              "url": "https://medium.com/ifood-tech/nossa-jornada-em-rust-d64d1975f05e"
            },
            {
              "label": "Kotlin docs",
              "url": "https://kotlinlang.org/docs/home.html"
            }
          ],
          "focus": "orderapi"
        },
        {
          "category": "Backend",
          "question": "Why do null safety and immutability matter in production services?",
          "answer": "They move entire classes of defects from runtime surprises to compile-time or local reasoning. In concurrent and event-driven services, immutable events and explicit nullability reduce hidden coupling, race conditions, and defensive null checks.",
          "references": [
            {
              "label": "Kotlin null safety",
              "url": "https://kotlinlang.org/docs/null-safety.html"
            },
            {
              "label": "Java immutable objects",
              "url": "https://docs.oracle.com/javase/tutorial/essential/concurrency/immutable.html"
            }
          ],
          "focus": "orderapi"
        },
        {
          "category": "Backend",
          "question": "How design automated tests for a distributed service?",
          "answer": "Use fast unit tests for domain rules, integration tests for database and broker contracts, consumer-driven or schema contract tests at service boundaries, and a small number of end-to-end smoke tests. Test behavior and failure handling, not implementation details.",
          "references": [
            {
              "label": "Test pyramid",
              "url": "https://martinfowler.com/articles/practical-test-pyramid.html"
            },
            {
              "label": "Schema Registry",
              "url": "https://docs.confluent.io/platform/current/schema-registry/index.html"
            }
          ],
          "focus": "orderapi"
        },
        {
          "category": "Data",
          "question": "SQL vs NoSQL in a food delivery backend?",
          "answer": "Choose by access pattern and consistency requirement. Orders, payments, and ledger-like state usually need relational transactions; high-volume lookups, sessions, carts, and projections may fit key-value or document stores. Do not choose NoSQL only for scale.",
          "references": [
            {
              "label": "PostgreSQL",
              "url": "https://www.postgresql.org/docs/current/tutorial-transactions.html"
            },
            {
              "label": "DynamoDB best practices",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html"
            }
          ],
          "focus": "orderdb"
        },
        {
          "category": "Data",
          "question": "How model order and payment data?",
          "answer": "Keep the authoritative write model normalized enough to protect invariants: order, items, status transitions, payment authorization, capture, refund, and audit events. Build denormalized read projections for search, history, and customer-facing queries.",
          "references": [
            {
              "label": "iFood CQRS transaction history",
              "url": "https://medium.com/ifood-tech/hist%C3%B3rico-de-transa%C3%A7%C3%B5es-das-escolhas-arquiteturais-ao-processo-de-constru%C3%A7%C3%A3o-71ebb0218d2a"
            }
          ],
          "focus": "orderdb"
        },
        {
          "category": "Data",
          "question": "How choose indexes for high-volume queries?",
          "answer": "Start from the exact query shape: equality predicates first, range or sort columns later, high selectivity, and covering columns only when worth the write cost. Validate with execution plans and production-like cardinality rather than guessing.",
          "references": [
            {
              "label": "PostgreSQL indexes",
              "url": "https://www.postgresql.org/docs/current/indexes.html"
            },
            {
              "label": "PostgreSQL EXPLAIN",
              "url": "https://www.postgresql.org/docs/current/using-explain.html"
            }
          ],
          "focus": "orderdb"
        },
        {
          "category": "Data",
          "question": "Why do isolation levels matter in order placement?",
          "answer": "Isolation defines which concurrent anomalies are possible. Inventory, payment, and state-transition writes need explicit transactional boundaries, unique constraints, optimistic or pessimistic concurrency control, and retry handling for serialization or deadlock failures.",
          "references": [
            {
              "label": "PostgreSQL isolation",
              "url": "https://www.postgresql.org/docs/current/transaction-iso.html"
            }
          ],
          "focus": "orderdb"
        },
        {
          "category": "Data",
          "question": "What causes database connection pool exhaustion?",
          "answer": "Slow queries, missing timeouts, synchronous downstream calls while holding connections, oversized transactions, or too-small pools. Fix by bounding concurrency, setting timeouts, shortening transactions, tuning pool size, and measuring wait time and active connections.",
          "references": [
            {
              "label": "HikariCP",
              "url": "https://github.com/brettwooldridge/HikariCP"
            }
          ],
          "focus": "orderdb"
        },
        {
          "category": "Messaging",
          "question": "SQS vs SNS vs Kafka?",
          "answer": "SNS fans notifications out to subscribers, SQS is a pull queue for competing consumers, and Kafka is a durable partitioned event log with replay and consumer groups. Use the simplest primitive that matches ordering, replay, fan-out, throughput, and operational needs.",
          "references": [
            {
              "label": "AWS SQS",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html"
            },
            {
              "label": "AWS SNS",
              "url": "https://docs.aws.amazon.com/sns/latest/dg/welcome.html"
            },
            {
              "label": "Kafka design",
              "url": "https://kafka.apache.org/documentation/#design"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Messaging",
          "question": "Why assume at-least-once delivery?",
          "answer": "Brokers can redeliver after consumer failure, timeout, retry, or rebalance. Even when the transport offers stronger semantics, business effects can still duplicate across boundaries, so consumers need idempotency keys, deduplication, or transactional state transitions.",
          "references": [
            {
              "label": "Kafka semantics",
              "url": "https://kafka.apache.org/documentation/#semantics"
            },
            {
              "label": "SQS visibility timeout",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Messaging",
          "question": "How implement an idempotent consumer?",
          "answer": "Give each event a stable ID, atomically record processing state or apply a unique constraint, make state transitions conditional, and only then acknowledge the message. Store enough audit data to replay or repair without double effects.",
          "references": [
            {
              "label": "Kafka semantics",
              "url": "https://kafka.apache.org/documentation/#semantics"
            },
            {
              "label": "Stripe idempotent requests",
              "url": "https://docs.stripe.com/api/idempotent_requests"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Messaging",
          "question": "How handle event ordering?",
          "answer": "Do not assume global ordering. Kafka preserves order within a partition, so key related events by aggregate ID when needed. Use sequence numbers, version checks, state machines, or reorder buffers when ordering matters.",
          "references": [
            {
              "label": "Kafka design",
              "url": "https://kafka.apache.org/documentation/#design"
            },
            {
              "label": "iFood order state machine",
              "url": "https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Messaging",
          "question": "What do you do when a consumer falls behind?",
          "answer": "Measure lag, scale consumer partitions or instances, reduce per-message work, batch downstream operations, apply backpressure, and use replay or catch-up mode deliberately. If poison messages block progress, isolate them in a DLQ with observability.",
          "references": [
            {
              "label": "Kafka consumer lag",
              "url": "https://kafka.apache.org/documentation/#consumerconfigs"
            },
            {
              "label": "SQS DLQ",
              "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Messaging",
          "question": "How evolve event schemas safely?",
          "answer": "Use a schema registry or explicit contract, prefer additive backward-compatible changes, version breaking changes, keep consumer tolerance for unknown fields, and coordinate rollout order: producer compatibility first, then consumers, or the reverse depending on compatibility direction.",
          "references": [
            {
              "label": "Schema Registry compatibility",
              "url": "https://docs.confluent.io/platform/current/schema-registry/avro.html"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Distributed systems",
          "question": "Synchronous vs asynchronous service communication?",
          "answer": "Synchronous calls are simple and immediate but propagate latency and failures; asynchronous events decouple availability and absorb spikes but add ordering, duplication, schema, and observability complexity. Choose per consistency and user-facing latency requirements.",
          "references": [
            {
              "label": "AWS iFood event-driven modernization",
              "url": "https://aws.amazon.com/blogs/industries/ifood-modernizes-its-financial-middleware-to-event-driven-architecture/"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Distributed systems",
          "question": "How combine timeouts, retries, and circuit breakers?",
          "answer": "Every network call needs a deadline. Retry only idempotent operations with exponential backoff and jitter, and cap total retry time below the caller deadline. Circuit breakers stop cascading failure when a dependency is unhealthy; bulkheads isolate resource pools.",
          "references": [
            {
              "label": "AWS reliability pillar",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html"
            },
            {
              "label": "Resilience4j",
              "url": "https://resilience4j.readme.io/docs"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Distributed systems",
          "question": "How handle distributed race conditions?",
          "answer": "First identify the invariant. Then use a single-writer boundary, database constraints, conditional updates, optimistic locking, idempotency keys, or a state machine. Locks across services are a last resort because they add availability and deadlock risk.",
          "references": [
            {
              "label": "PostgreSQL concurrency control",
              "url": "https://www.postgresql.org/docs/current/mvcc.html"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Distributed systems",
          "question": "Strong vs eventual consistency in food delivery?",
          "answer": "Money, order state transitions, inventory reservation, and assignment commitments need strong local consistency. Search, ratings aggregates, analytics, recommendations, and customer-facing projections can often tolerate bounded staleness if freshness is measured.",
          "references": [
            {
              "label": "CAP theorem paper",
              "url": "https://www.comp.nus.edu.sg/~gilbert/pubs/BrewersConjecture-SigAct.pdf"
            },
            {
              "label": "iFood CQRS transaction history",
              "url": "https://medium.com/ifood-tech/hist%C3%B3rico-de-transa%C3%A7%C3%B5es-das-escolhas-arquiteturais-ao-processo-de-constru%C3%A7%C3%A3o-71ebb0218d2a"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Cloud and runtime",
          "question": "Horizontal vs vertical scaling in practice?",
          "answer": "Horizontal scaling increases fault tolerance and capacity but requires statelessness and distributed-state handling. Vertical scaling can be pragmatic for hot legacy services or memory-bound workloads. iFood public engineering posts describe using both when horizontal scaling alone did not solve performance.",
          "references": [
            {
              "label": "iFood Rust trade-offs",
              "url": "https://medium.com/ifood-tech/nossa-jornada-em-rust-d64d1975f05e"
            },
            {
              "label": "AWS reliability pillar",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html"
            }
          ],
          "focus": "observability"
        },
        {
          "category": "Cloud and runtime",
          "question": "Readiness vs liveness probes in Kubernetes?",
          "answer": "Readiness controls whether a pod receives traffic; liveness controls whether Kubernetes restarts it. A slow dependency should usually affect readiness, not liveness. Incorrect probes turn partial degradation into restart loops or blackhole traffic.",
          "references": [
            {
              "label": "Kubernetes probes",
              "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"
            }
          ],
          "focus": "observability"
        },
        {
          "category": "Cloud and runtime",
          "question": "How autoscale event-driven services?",
          "answer": "Use CPU or memory as a baseline, but scale workers on backlog or lag when throughput is queue-bound. Keep max replicas bounded, protect downstream databases, and test scale-down behavior so in-flight messages are not dropped.",
          "references": [
            {
              "label": "Kubernetes HPA",
              "url": "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/"
            },
            {
              "label": "iFood Kubernetes scale migration",
              "url": "https://medium.com/ifood-engineering/the-challenge-of-scale-nonstop-growth-with-kubernetes-and-helm-7a1b0ea2666f"
            }
          ],
          "focus": "observability"
        },
        {
          "category": "Observability",
          "question": "What belongs in production observability?",
          "answer": "RED or USE metrics per service, consumer lag, latency percentiles, saturation, error rate, distributed traces with correlation IDs, structured logs, business-level order funnel metrics, dashboards, and SLO-burn alerts. Logging alone is not observability.",
          "references": [
            {
              "label": "Google SRE monitoring",
              "url": "https://sre.google/sre-book/monitoring-distributed-systems/"
            },
            {
              "label": "OpenTelemetry",
              "url": "https://opentelemetry.io/docs/"
            }
          ],
          "focus": "observability"
        },
        {
          "category": "API design",
          "question": "How design stable service API contracts?",
          "answer": "Use explicit resource semantics, validation errors, pagination, consistent error shapes, idempotency keys for unsafe retries, backward-compatible evolution, version only for breaking changes, and contract tests. Timeouts and ownership must be part of the contract discussion.",
          "references": [
            {
              "label": "Microsoft REST API guidelines",
              "url": "https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design"
            },
            {
              "label": "OpenAPI",
              "url": "https://www.openapis.org/"
            }
          ],
          "focus": "gateway"
        },
        {
          "category": "Security",
          "question": "What security topics matter in backend interviews?",
          "answer": "Authentication proves identity; authorization proves permission. Protect tokens, validate input, scope service-to-service permissions, encrypt sensitive data, avoid leaking PII in logs, rate-limit abuse, and audit money-moving actions.",
          "references": [
            {
              "label": "OWASP API Security",
              "url": "https://owasp.org/API-Security/"
            },
            {
              "label": "OAuth 2.0",
              "url": "https://datatracker.ietf.org/doc/html/rfc6749"
            }
          ],
          "focus": "payment"
        },
        {
          "category": "Production depth",
          "question": "How prepare the project deep-dive question?",
          "answer": "Choose one production system and explain context, scale, architecture, your personal decision, rejected alternatives, failure modes, metrics, incident learning, and what you would change now. Senior interviewers probe causality and ownership, not a polished story.",
          "references": [
            {
              "label": "Uber design and architecture interview guidance",
              "url": "https://www.uber.com/blog/how-to-rock-an-engineering-manager-interview/"
            },
            {
              "label": "DoorDash interview preparation",
              "url": "https://careersatdoordash.com/blog/how-to-prepare-for-a-technical-interview/"
            }
          ],
          "focus": "observability"
        }
      ],
      "sections": [
        {
          "title": "Evidence Map",
          "body": "### Candidate-reported evidence\n\n| Evidence | Source type | What to extract |\n|---|---|---|\n| iFood candidates report recruiter screening, technical interview, system design, coding or HackerRank-style stages, database knowledge, and culture fit. | Public interview reports | Treat as a distribution of formats, not a guarantee. |\n| A senior backend candidate reported SQS/messaging questions in the system design stage. | Public interview report | Prepare SQS, SNS, Kafka, retries, DLQ, ordering, and consumer lag. |\n| A staff-level candidate reported questions about high-availability and high-scalability systems. | Public interview report | Prepare concrete availability math, failover, bottleneck analysis, and incident stories. |\n| An iFood system design report describes a restaurant-rating microservice with listing, restaurant average, and creation after delivered orders. | Public interview report | Practice API contracts, asynchronous ingestion, aggregates, partitioning, cache, and consistency. |\n| DoorDash candidates report practical implementation, dispatch, real-time tracking, payment flows, debugging, idempotency, and project deep dives. | Public interview reports | Use DoorDash as transfer practice for marketplace operations, even if your interview is iFood. |\n| Uber candidates report Uber Eats search, homepage/feed, geo-indexing, caching, and high-scale design. | Public interview reports | Use Uber Eats as transfer practice for discovery, ranking, geo, and latency. |\n\n### Official or engineering-derived evidence\n\n| Evidence | Source type | What it means for study |\n|---|---|---|\n| iFood job posts list Java, Kotlin or Rust, AWS, Kubernetes, Docker, relational and NoSQL databases, queues/topics, testing, security, distributed systems, scalability, and production troubleshooting. | Official job posts | These are high-confidence concept areas even when not literal interview questions. |\n| iFood uses asynchronous events, state machines, SQS/SNS, polling, fallback paths, and in-memory indexing in restaurant order delivery. | iFood/Movile engineering publication | Expect event-driven reasoning, at-least-once delivery, failure isolation, and operational fallback. |\n| iFood modernized financial middleware toward event-driven microservices, DDD bounded contexts, BFF, EventBridge, and measurable availability/MTTR improvements. | AWS customer story | Know why decomposition helps and what it costs. |\n| iFood search historically used PostgreSQL logical replication, full-text search, pg_trgm, PostGIS, range types, replicas, and load balancing for a geo-located high-TPS search API. | PostgreSQL conference abstract | Do not assume every search problem requires Elasticsearch; justify storage from access patterns. |\n| Uber publishes H3, DeepETA, real-time geospatial analytics, and delivery search architecture. | Uber engineering | Use these as authoritative reference points for geo, ETA, and search trade-offs. |\n| DoorDash publishes dispatch optimization, experimentation, simulation, feature stores, and distributed dispatch architecture. | DoorDash engineering | Use these for assignment timing, batching, marketplace optimization, and safe rollout. |"
        },
        {
          "title": "Study System",
          "body": "Use evidence-based study techniques rather than passive reading.\n\n| Technique | How to apply here |\n|---|---|\n| Active recall | Read only the question. Speak a complete answer before revealing the preview. |\n| Spaced repetition | Review missed questions after 1 day, 3 days, and 7 days. The app Review mode is the queue. |\n| Interleaving | Rotate data, messaging, cloud, API, and production-depth questions in one session. |\n| Feynman explanation | Explain one answer as if to a junior engineer, then re-add the precise technical terms. |\n| Concrete production anchor | Attach each concept to one real project you operated. Interviewers probe depth through follow-ups. |\n| Error log | Keep a personal list of questions where your first answer missed a trade-off or failure mode. |\n\n### Two-round preparation sequence\n\n1. **Round 1, technical concepts:** start with data, messaging, distributed systems, cloud, and observability.\n2. **Round 2, system design:** move to `food-delivery-system-design.md` and the System Design Lab food-delivery scenario.\n3. **Final review:** answer mixed questions from both files without notes, then draw the food-delivery platform from memory."
        },
        {
          "title": "Backend and Language Fundamentals",
          "body": "### What interviewers are really testing\n\nSenior backend interviews rarely reward syntax trivia. Language questions become production judgment questions:\n\n- Can you choose Java, Kotlin, Rust, or another language using explicit trade-offs?\n- Do you understand memory, concurrency, nullability, error handling, and operability?\n- Can you write code that is testable, observable, and safe to evolve?\n- Can you explain why a language or framework fits the team and workload?\n\niFood's public Rust adoption article is a useful model: the decision criteria were resilience, team productivity, learning curve, and efficient resource usage. That is stronger than saying a language is \"fast\" or \"modern\".\n\n### High-quality answer shape\n\n```text\nContext: workload and constraints\nDecision: technology chosen\nTrade-offs: productivity, memory, latency, hiring, ecosystem, migration cost\nFailure modes: what can go wrong in production\nMeasurement: latency, memory, CPU, errors, deploy/rollback behavior\n```"
        },
        {
          "title": "Databases and Data Modeling",
          "body": "### Decision order\n\n1. Identify the write invariant.\n2. Identify dominant reads.\n3. Decide consistency and freshness.\n4. Choose storage and indexes.\n5. Decide what becomes an asynchronous projection.\n\nExamples:\n\n- **Order state:** strong local invariant, state machine, transactional writes.\n- **Payment ledger:** strong consistency and auditability.\n- **Order history/search:** asynchronous projection, optimized read schema, bounded staleness.\n- **Restaurant rating average:** eventually consistent aggregate if a few seconds of lag is acceptable.\n- **Courier latest location:** ephemeral high-write key-value or in-memory state, with durable events downstream.\n\n### Common traps\n\n| Trap | Better answer |\n|---|---|\n| “NoSQL because scale” | Name the access pattern, partition key, consistency requirement, and operational cost. |\n| “Add an index” | Show predicate order, cardinality, write amplification, and execution-plan validation. |\n| “Use a transaction everywhere” | Keep transactions short; do not hold them across network calls. |\n| “Cache everything” | Define invalidation, staleness budget, hot-key behavior, and failure mode. |"
        },
        {
          "title": "Messaging and Event-Driven Architecture",
          "body": "### Core mental model\n\nMessaging is not only a performance optimization. It is a consistency, availability, and coupling decision.\n\n- **Queue:** work distribution; one consumer group processes each item.\n- **Topic or pub/sub:** fan-out notification to independent subscribers.\n- **Event log:** durable ordered records that can be replayed by independent consumer groups.\n\n### Production checklist\n\n- Stable event ID and aggregate ID.\n- Schema version and compatibility policy.\n- Ordering requirement by key or aggregate.\n- Idempotency and deduplication strategy.\n- Retry count, backoff, visibility timeout, DLQ.\n- Consumer lag and backlog alerts.\n- Replay and disaster-recovery procedure.\n- PII and data-retention constraints.\n\n### iFood-specific anchor\n\nPublic iFood architecture material describes order events validated through a state machine, propagated through SNS, indexed for polling, and backed by fallback services. The senior-level insight is the combination: state machine plus fan-out plus polling plus circuit-breaker fallback. Do not reduce it to “we use queues”."
        },
        {
          "title": "Distributed Systems and Resilience",
          "body": "### Failure-first thinking\n\nA strong answer starts from what fails:\n\n- downstream service slow or unavailable\n- duplicate event delivery\n- out-of-order events\n- partial writes\n- clock skew\n- consumer rebalance\n- database failover and replication lag\n- hot partition or hot key\n- deployment regression\n\nThen connect the control to the failure:\n\n| Failure | Control |\n|---|---|\n| Slow dependency | timeout, bounded concurrency, circuit breaker, fallback |\n| Duplicate event | idempotency key, unique constraint, conditional state transition |\n| Retry storm | exponential backoff, jitter, retry budget, deadline |\n| Backlog growth | autoscale consumers, batch work, shed load, backpressure |\n| Partial write | transaction, outbox, reconciliation job |\n| Split brain | leader election with quorum, fencing, single-writer discipline |"
        },
        {
          "title": "Cloud, Kubernetes, and Observability",
          "body": "### Kubernetes production answers\n\n- Readiness is traffic admission; liveness is process health.\n- HPA must scale on the real bottleneck. Queue workers often need lag/backlog metrics, not only CPU.\n- Resource requests affect scheduling; limits affect throttling and eviction behavior.\n- Rolling deployments need backward-compatible schema and API changes.\n- Autoscaling does not fix downstream saturation. Protect the database with bounded concurrency and backpressure.\n\n### Observability answer frame\n\nFor a food-ordering service, measure at three levels:\n\n1. **Infrastructure:** CPU, memory, pod restarts, network, disk, database connections.\n2. **Service:** request rate, error rate, latency percentiles, dependency latency, saturation.\n3. **Business:** checkout success, restaurant acceptance, dispatch assignment, delivery completion, cancellation, refund lag.\n\nAlert on user impact or SLO burn. Use traces and correlation IDs to connect API calls and asynchronous event processing."
        },
        {
          "title": "API Design and Security",
          "body": "### Contract checklist\n\n- Resource naming and ownership are clear.\n- Unsafe operations accept an idempotency key or natural idempotency constraint.\n- Errors are machine-readable and consistent.\n- Pagination uses cursors when datasets are large or mutable.\n- Versioning is reserved for breaking changes.\n- Timeouts, rate limits, and payload limits are documented.\n- Contract tests protect producer and consumer rollout.\n\n### Security checklist\n\n- Validate authorization at the service, not only the gateway.\n- Use least-privilege service identities.\n- Never log tokens, full payment data, or unnecessary PII.\n- Protect webhooks with signatures and replay defenses.\n- Rate-limit credential stuffing, card testing, and expensive public endpoints.\n- Audit financial and administrative actions."
        },
        {
          "title": "Project Deep-Dive Preparation",
          "body": "Prepare one project using this compressed structure:\n\n```text\n1. Business problem and scale\n2. Architecture before/after\n3. Your personal decision, not the team's vague decision\n4. Alternatives rejected and why\n5. Production incident or bottleneck\n6. Metrics before/after\n7. What you would simplify now\n```\n\nPractice these follow-ups:\n\n- Why did you choose that database?\n- What consistency did users actually need?\n- What happens when the broker is down?\n- How did you know the bottleneck was the database?\n- What was the rollback plan?\n- Which metric proved success?\n- What did you personally own?"
        }
      ],
      "references": [
        {
          "label": "iFood backend interview reports",
          "url": "https://www.glassdoor.com.br/Entrevista/iFood-Backend-Software-Engineer-Perguntas-entrevista-EI_IE1396166.0,5_KO6,31.htm"
        },
        {
          "label": "iFood process synthesis",
          "url": "https://entrevia.app/pt/entrevistas/ifood"
        },
        {
          "label": "iFood senior backend job post",
          "url": "https://job-boards.greenhouse.io/ifoodcarreiras/jobs/8892993002"
        },
        {
          "label": "iFood Rust and JVM trade-offs",
          "url": "https://medium.com/ifood-tech/nossa-jornada-em-rust-d64d1975f05e"
        },
        {
          "label": "Kotlin docs",
          "url": "https://kotlinlang.org/docs/home.html"
        },
        {
          "label": "Kotlin null safety",
          "url": "https://kotlinlang.org/docs/null-safety.html"
        },
        {
          "label": "Java immutable objects",
          "url": "https://docs.oracle.com/javase/tutorial/essential/concurrency/immutable.html"
        },
        {
          "label": "Test pyramid",
          "url": "https://martinfowler.com/articles/practical-test-pyramid.html"
        },
        {
          "label": "Schema Registry",
          "url": "https://docs.confluent.io/platform/current/schema-registry/index.html"
        },
        {
          "label": "PostgreSQL",
          "url": "https://www.postgresql.org/docs/current/tutorial-transactions.html"
        },
        {
          "label": "DynamoDB best practices",
          "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html"
        },
        {
          "label": "iFood CQRS transaction history",
          "url": "https://medium.com/ifood-tech/hist%C3%B3rico-de-transa%C3%A7%C3%B5es-das-escolhas-arquiteturais-ao-processo-de-constru%C3%A7%C3%A3o-71ebb0218d2a"
        },
        {
          "label": "PostgreSQL indexes",
          "url": "https://www.postgresql.org/docs/current/indexes.html"
        },
        {
          "label": "PostgreSQL EXPLAIN",
          "url": "https://www.postgresql.org/docs/current/using-explain.html"
        },
        {
          "label": "PostgreSQL isolation",
          "url": "https://www.postgresql.org/docs/current/transaction-iso.html"
        },
        {
          "label": "HikariCP",
          "url": "https://github.com/brettwooldridge/HikariCP"
        },
        {
          "label": "AWS SQS",
          "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html"
        },
        {
          "label": "AWS SNS",
          "url": "https://docs.aws.amazon.com/sns/latest/dg/welcome.html"
        },
        {
          "label": "Kafka design",
          "url": "https://kafka.apache.org/documentation/#design"
        },
        {
          "label": "Kafka semantics",
          "url": "https://kafka.apache.org/documentation/#semantics"
        },
        {
          "label": "SQS visibility timeout",
          "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html"
        },
        {
          "label": "Stripe idempotent requests",
          "url": "https://docs.stripe.com/api/idempotent_requests"
        },
        {
          "label": "iFood order state machine",
          "url": "https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835"
        },
        {
          "label": "Kafka consumer lag",
          "url": "https://kafka.apache.org/documentation/#consumerconfigs"
        },
        {
          "label": "SQS DLQ",
          "url": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html"
        },
        {
          "label": "Schema Registry compatibility",
          "url": "https://docs.confluent.io/platform/current/schema-registry/avro.html"
        },
        {
          "label": "AWS iFood event-driven modernization",
          "url": "https://aws.amazon.com/blogs/industries/ifood-modernizes-its-financial-middleware-to-event-driven-architecture/"
        },
        {
          "label": "AWS reliability pillar",
          "url": "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html"
        },
        {
          "label": "Resilience4j",
          "url": "https://resilience4j.readme.io/docs"
        },
        {
          "label": "PostgreSQL concurrency control",
          "url": "https://www.postgresql.org/docs/current/mvcc.html"
        },
        {
          "label": "CAP theorem paper",
          "url": "https://www.comp.nus.edu.sg/~gilbert/pubs/BrewersConjecture-SigAct.pdf"
        },
        {
          "label": "iFood Rust trade-offs",
          "url": "https://medium.com/ifood-tech/nossa-jornada-em-rust-d64d1975f05e"
        },
        {
          "label": "Kubernetes probes",
          "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"
        },
        {
          "label": "Kubernetes HPA",
          "url": "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/"
        },
        {
          "label": "iFood Kubernetes scale migration",
          "url": "https://medium.com/ifood-engineering/the-challenge-of-scale-nonstop-growth-with-kubernetes-and-helm-7a1b0ea2666f"
        },
        {
          "label": "Google SRE monitoring",
          "url": "https://sre.google/sre-book/monitoring-distributed-systems/"
        },
        {
          "label": "OpenTelemetry",
          "url": "https://opentelemetry.io/docs/"
        },
        {
          "label": "Microsoft REST API guidelines",
          "url": "https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design"
        },
        {
          "label": "OpenAPI",
          "url": "https://www.openapis.org/"
        },
        {
          "label": "OWASP API Security",
          "url": "https://owasp.org/API-Security/"
        },
        {
          "label": "OAuth 2.0",
          "url": "https://datatracker.ietf.org/doc/html/rfc6749"
        },
        {
          "label": "Uber design and architecture interview guidance",
          "url": "https://www.uber.com/blog/how-to-rock-an-engineering-manager-interview/"
        },
        {
          "label": "DoorDash interview preparation",
          "url": "https://careersatdoordash.com/blog/how-to-prepare-for-a-technical-interview/"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Food Delivery Technical Interviews visual model",
          "diagram": "../diagrams/system-design-lab-food-delivery-platform.html",
          "nodes": [
            {
              "id": "customer",
              "label": "Customer",
              "sublabel": "browses + orders",
              "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
              "type": "external"
            },
            {
              "id": "restaurant",
              "label": "Restaurant",
              "sublabel": "accepts + prepares",
              "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
              "type": "external"
            },
            {
              "id": "courier",
              "label": "Courier",
              "sublabel": "moves + delivers",
              "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
              "type": "external"
            },
            {
              "id": "gateway",
              "label": "API Gateway",
              "sublabel": "auth + routing",
              "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
              "type": "backend"
            },
            {
              "id": "catalog",
              "label": "Catalog Service",
              "sublabel": "menus + availability",
              "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
              "type": "backend"
            },
            {
              "id": "searchidx",
              "label": "Search Index",
              "sublabel": "geo + lexical + vector",
              "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
              "type": "database"
            },
            {
              "id": "geoindex",
              "label": "Geo Index",
              "sublabel": "H3/cells + distance",
              "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
              "type": "database"
            },
            {
              "id": "orderapi",
              "label": "Order Service",
              "sublabel": "state machine owner",
              "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
              "type": "backend"
            },
            {
              "id": "orderdb",
              "label": "Order DB",
              "sublabel": "canonical order state",
              "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
              "type": "database"
            },
            {
              "id": "payment",
              "label": "Payment Service",
              "sublabel": "authorize/capture/refund",
              "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
              "type": "external"
            },
            {
              "id": "ledger",
              "label": "Payment Ledger",
              "sublabel": "auditable money facts",
              "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
              "type": "cloud"
            },
            {
              "id": "bus",
              "label": "Event Bus",
              "sublabel": "order/payment events",
              "explanation": "Publish facts only after committed state changes. Event consumers build restaurant tickets, read projections, history, analytics, and downstream workflows. Handle duplicates, ordering, lag, replay, and poison messages explicitly.",
              "type": "messagebus"
            },
            {
              "id": "cache",
              "label": "Read Projections",
              "sublabel": "status + history + cache",
              "explanation": "Publish facts only after committed state changes. Event consumers build restaurant tickets, read projections, history, analytics, and downstream workflows. Handle duplicates, ordering, lag, replay, and poison messages explicitly.",
              "type": "database"
            },
            {
              "id": "dispatch",
              "label": "Dispatch Engine",
              "sublabel": "match + batch + optimize",
              "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
              "type": "backend"
            },
            {
              "id": "eta",
              "label": "ETA Service",
              "sublabel": "prep + travel prediction",
              "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
              "type": "backend"
            },
            {
              "id": "tracking",
              "label": "Tracking Service",
              "sublabel": "live courier positions",
              "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
              "type": "backend"
            },
            {
              "id": "notify",
              "label": "Notification Service",
              "sublabel": "push/SMS/email updates",
              "explanation": "Scale stateless reads, protect write correctness, degrade personalization before checkout, observe business funnel metrics and consumer lag, and define fallbacks for restaurant, payment, dispatch, and notification failures.",
              "type": "backend"
            },
            {
              "id": "observability",
              "label": "Observability",
              "sublabel": "SLOs + funnel + lag",
              "explanation": "Scale stateless reads, protect write correctness, degrade personalization before checkout, observe business funnel metrics and consumer lag, and define fallbacks for restaurant, payment, dispatch, and notification failures.",
              "type": "cloud"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "customer",
          "label": "Customer",
          "sublabel": "browses + orders",
          "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
          "type": "external"
        },
        {
          "id": "restaurant",
          "label": "Restaurant",
          "sublabel": "accepts + prepares",
          "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
          "type": "external"
        },
        {
          "id": "courier",
          "label": "Courier",
          "sublabel": "moves + delivers",
          "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
          "type": "external"
        },
        {
          "id": "gateway",
          "label": "API Gateway",
          "sublabel": "auth + routing",
          "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
          "type": "backend"
        },
        {
          "id": "catalog",
          "label": "Catalog Service",
          "sublabel": "menus + availability",
          "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
          "type": "backend"
        },
        {
          "id": "searchidx",
          "label": "Search Index",
          "sublabel": "geo + lexical + vector",
          "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
          "type": "database"
        },
        {
          "id": "geoindex",
          "label": "Geo Index",
          "sublabel": "H3/cells + distance",
          "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
          "type": "database"
        },
        {
          "id": "orderapi",
          "label": "Order Service",
          "sublabel": "state machine owner",
          "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
          "type": "backend"
        },
        {
          "id": "orderdb",
          "label": "Order DB",
          "sublabel": "canonical order state",
          "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
          "type": "database"
        },
        {
          "id": "payment",
          "label": "Payment Service",
          "sublabel": "authorize/capture/refund",
          "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
          "type": "external"
        },
        {
          "id": "ledger",
          "label": "Payment Ledger",
          "sublabel": "auditable money facts",
          "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
          "type": "cloud"
        },
        {
          "id": "bus",
          "label": "Event Bus",
          "sublabel": "order/payment events",
          "explanation": "Publish facts only after committed state changes. Event consumers build restaurant tickets, read projections, history, analytics, and downstream workflows. Handle duplicates, ordering, lag, replay, and poison messages explicitly.",
          "type": "messagebus"
        },
        {
          "id": "cache",
          "label": "Read Projections",
          "sublabel": "status + history + cache",
          "explanation": "Publish facts only after committed state changes. Event consumers build restaurant tickets, read projections, history, analytics, and downstream workflows. Handle duplicates, ordering, lag, replay, and poison messages explicitly.",
          "type": "database"
        },
        {
          "id": "dispatch",
          "label": "Dispatch Engine",
          "sublabel": "match + batch + optimize",
          "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
          "type": "backend"
        },
        {
          "id": "eta",
          "label": "ETA Service",
          "sublabel": "prep + travel prediction",
          "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
          "type": "backend"
        },
        {
          "id": "tracking",
          "label": "Tracking Service",
          "sublabel": "live courier positions",
          "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
          "type": "backend"
        },
        {
          "id": "notify",
          "label": "Notification Service",
          "sublabel": "push/SMS/email updates",
          "explanation": "Scale stateless reads, protect write correctness, degrade personalization before checkout, observe business funnel metrics and consumer lag, and define fallbacks for restaurant, payment, dispatch, and notification failures.",
          "type": "backend"
        },
        {
          "id": "observability",
          "label": "Observability",
          "sublabel": "SLOs + funnel + lag",
          "explanation": "Scale stateless reads, protect write correctness, degrade personalization before checkout, observe business funnel metrics and consumer lag, and define fallbacks for restaurant, payment, dispatch, and notification failures.",
          "type": "cloud"
        }
      ]
    },
    {
      "id": "food-delivery-system-design",
      "title": "Food Delivery System Design",
      "category": "company",
      "summary": "Marketplace architecture scenarios covering ordering, discovery, geo search, dispatch, ETA, tracking, payments, reliability, and company-specific practice prompts.",
      "sourcePath": "../food-delivery-system-design.md",
      "diagram": "../diagrams/system-design-lab-food-delivery-platform.html",
      "questions": [
        {
          "category": "Interview evidence",
          "question": "What does public evidence suggest about the iFood system design round?",
          "answer": "Candidate reports describe a live scenario, two interviewers challenging decisions, and pressure to justify service boundaries, data consistency, messaging, scalability, and operational trade-offs. Treat this as a conversational architecture review, not a whiteboard-only exercise.",
          "references": [
            {
              "label": "iFood backend interview reports",
              "url": "https://www.glassdoor.com.br/Entrevista/iFood-Backend-Software-Engineer-Perguntas-entrevista-EI_IE1396166.0,5_KO6,31.htm"
            },
            {
              "label": "iFood process synthesis",
              "url": "https://entrevia.app/pt/entrevistas/ifood"
            }
          ],
          "focus": "orderapi"
        },
        {
          "category": "Interview evidence",
          "question": "Which iFood system design question is specifically reported publicly?",
          "answer": "A public report asks for the architecture and API contracts of a restaurant-rating microservice: list reviews, expose restaurant average, and create a review from a delivered order. Strong answers cover endpoints, validation, event ingestion, aggregate consistency, cache, pagination, scale, and failure modes.",
          "references": [
            {
              "label": "Restaurant-rating question report",
              "url": "https://www.glassdoor.com.br/Entrevista/Desenhe-a-arquitetura-e-os-contratos-de-API-do-microsservi%C3%A7o-de-avalia%C3%A7%C3%B5es-contemplando-listagem-de-avalia%C3%A7%C3%B5es-m%C3%A9dia-do-r-QTN_9045417.htm"
            }
          ],
          "focus": "orderapi"
        },
        {
          "category": "Framework",
          "question": "How should you structure a senior system design answer?",
          "answer": "Clarify actors and scale, define functional and nonfunctional requirements, sketch APIs and core entities, design the write path and read path, then deep-dive consistency, failure, scaling, and observability. Make trade-offs explicit as you draw.",
          "references": [
            {
              "label": "Uber design interview guidance",
              "url": "https://www.uber.com/blog/how-to-rock-an-engineering-manager-interview/"
            },
            {
              "label": "DoorDash interview preparation",
              "url": "https://careersatdoordash.com/blog/how-to-prepare-for-a-technical-interview/"
            }
          ],
          "focus": "gateway"
        },
        {
          "category": "Ordering core",
          "question": "Design the end-to-end food delivery ordering system.",
          "answer": "Separate discovery, checkout, order state machine, restaurant acceptance, dispatch, payment, tracking, notification, and settlement. Keep order state authoritative, use events for integration, and design read paths for customer, restaurant, and courier views.",
          "references": [
            {
              "label": "iFood connection architecture",
              "url": "https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835"
            },
            {
              "label": "AWS iFood event-driven modernization",
              "url": "https://aws.amazon.com/blogs/industries/ifood-modernizes-its-financial-middleware-to-event-driven-architecture/"
            }
          ],
          "focus": "orderapi"
        },
        {
          "category": "Ordering core",
          "question": "How do you model the order state machine?",
          "answer": "Define states such as created, payment pending, placed, accepted, preparing, ready, courier assigned, picked up, delivered, cancelled, and refunded. Reject illegal transitions in one authoritative service and emit immutable events after committed state changes.",
          "references": [
            {
              "label": "iFood Gateway Core state machine",
              "url": "https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835"
            }
          ],
          "focus": "orderapi"
        },
        {
          "category": "Ordering core",
          "question": "What happens when a restaurant does not accept an order?",
          "answer": "Start an acceptance timeout after order placement, notify through the restaurant channel, use fallback contact or cancellation policy, and keep retry/fallback state visible. Do not silently let the customer wait.",
          "references": [
            {
              "label": "iFood connection architecture",
              "url": "https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835"
            }
          ],
          "focus": "orderapi"
        },
        {
          "category": "Discovery",
          "question": "Design nearby restaurant search.",
          "answer": "Pre-filter candidates by geospatial cell or distance, opening hours, delivery radius, availability, and fulfillment type; retrieve lexical and semantic matches; rank with relevance, ETA, price, quality, and personalization. Cache short-lived results and invalidate availability quickly.",
          "references": [
            {
              "label": "Uber Delivery Search platform",
              "url": "https://www.uber.com/us/en/blog/evolution-and-scale-of-ubers-delivery-search-platform/"
            },
            {
              "label": "iFood PostgreSQL search",
              "url": "https://www.postgresql.eu/events/pgconfeu2019/schedule/session/2795-building-ifoods-content-search-platform-with-postgresql/"
            }
          ],
          "focus": "searchidx"
        },
        {
          "category": "Discovery",
          "question": "Design the Uber Eats-style home feed.",
          "answer": "Treat feed as a read composition problem: candidate generation, ranking, diversity, inventory filtering, promotion modules, and presentation hydration. Use short-TTL caches for stable pieces, but keep availability and delivery promises fresh.",
          "references": [
            {
              "label": "Uber delivery search",
              "url": "https://www.uber.com/us/en/blog/evolution-and-scale-of-ubers-delivery-search-platform/"
            },
            {
              "label": "Uber Eats recommendations",
              "url": "https://www.uber.com/us/en/blog/uber-eats-recommending-marketplace/"
            }
          ],
          "focus": "searchidx"
        },
        {
          "category": "Discovery",
          "question": "How do you keep restaurant availability fresh in search?",
          "answer": "Availability changes are high-churn operational facts. Emit menu/store status events, update a low-latency availability index or cache, use short TTLs for derived views, and filter closed or unavailable candidates before expensive ranking.",
          "references": [
            {
              "label": "iFood order-notification scale",
              "url": "https://www.gridgain.com/resources/summit/what-we-learned-supporting-1m-rpm-10-ms-latency-using-apache-ignite-ifood"
            },
            {
              "label": "Uber delivery search",
              "url": "https://www.uber.com/us/en/blog/evolution-and-scale-of-ubers-delivery-search-platform/"
            }
          ],
          "focus": "searchidx"
        },
        {
          "category": "Dispatch",
          "question": "Design courier-order assignment.",
          "answer": "Candidate generation selects nearby eligible couriers, prediction services estimate pickup time, travel time, acceptance probability, and delivery impact, then an assignment or optimization layer chooses single or batched matches under fairness and latency constraints.",
          "references": [
            {
              "label": "DoorDash DeepRed",
              "url": "https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/"
            },
            {
              "label": "DoorDash next-generation dispatch",
              "url": "https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/"
            }
          ],
          "focus": "dispatch"
        },
        {
          "category": "Dispatch",
          "question": "When should you dispatch a courier?",
          "answer": "Dispatching too early increases courier idle time; too late increases customer wait. Use predicted food-ready time, courier travel time, acceptance probability, and preparation uncertainty to minimize total delivery cost rather than assigning immediately.",
          "references": [
            {
              "label": "DoorDash dispatch timing research",
              "url": "https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/"
            },
            {
              "label": "DoorDash DeepRed",
              "url": "https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/"
            }
          ],
          "focus": "dispatch"
        },
        {
          "category": "Dispatch",
          "question": "How does order batching change dispatch?",
          "answer": "Batching can reduce courier cost and increase throughput, but creates coupling: one delayed pickup can hurt two customers. Model pickup order, travel order, preparation uncertainty, customer impact, and courier feasibility as an optimization problem with real-time constraints.",
          "references": [
            {
              "label": "DoorDash next-generation dispatch",
              "url": "https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/"
            },
            {
              "label": "DoorDash reinforcement learning dispatch",
              "url": "https://careersatdoordash.com/blog/aligning-dispatch-to-reality-using-reinforcement-learning-to-adapt-real-time-objective-weight/"
            }
          ],
          "focus": "dispatch"
        },
        {
          "category": "ETA",
          "question": "How do you compute delivery ETA?",
          "answer": "ETA is a pipeline: food preparation prediction, restaurant wait, courier assignment and travel, pickup, delivery travel, and dropoff. Use routing data plus machine-learning corrections, expose confidence ranges internally, and update continuously as events arrive.",
          "references": [
            {
              "label": "Uber DeepETA",
              "url": "https://www.uber.com/us/en/blog/deepeta-how-uber-predicts-arrival-times/"
            },
            {
              "label": "DoorDash dispatch ML",
              "url": "https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/"
            }
          ],
          "focus": "eta"
        },
        {
          "category": "ETA",
          "question": "What matters more in ETA: correctness or latency?",
          "answer": "Both, but their roles differ. Initial checkout ETA must be fast and conservative enough to set expectations; in-flight ETA can spend more computation and improve with observed events. Define staleness and decision latency for each consumer.",
          "references": [
            {
              "label": "Uber DeepETA",
              "url": "https://www.uber.com/us/en/blog/deepeta-how-uber-predicts-arrival-times/"
            }
          ],
          "focus": "eta"
        },
        {
          "category": "Real-time",
          "question": "Design live courier tracking.",
          "answer": "Couriers publish location updates through a mobile ingestion path; validate, throttle, and store latest position in a low-latency spatial or key-value store; fan out filtered updates through WebSocket or push channels to authorized consumers. Persist useful events asynchronously.",
          "references": [
            {
              "label": "DoorDash real-time tracking interview reports",
              "url": "https://www.glassdoor.com/Interview/DoorDash-Software-Engineer-Interview-Questions-EI_IE813138.0,8_KO9,27.htm"
            },
            {
              "label": "Redis geospatial",
              "url": "https://redis.io/docs/latest/develop/data-types/geospatial/"
            }
          ],
          "focus": "tracking"
        },
        {
          "category": "Real-time",
          "question": "WebSocket vs polling for customer tracking?",
          "answer": "WebSockets reduce repeated request overhead and support push updates, but require connection state, scaling, heartbeat, and reconnection design. Polling is simpler and horizontally stateless but increases latency and load. Use push notification as a degraded/offline fallback.",
          "references": [
            {
              "label": "WebSocket RFC",
              "url": "https://datatracker.ietf.org/doc/html/rfc6455"
            },
            {
              "label": "Firebase Cloud Messaging",
              "url": "https://firebase.google.com/docs/cloud-messaging"
            }
          ],
          "focus": "tracking"
        },
        {
          "category": "Notifications",
          "question": "Design order-status notifications.",
          "answer": "Consume order state events, select channels by urgency and user preference, deduplicate notifications, localize and personalize content, respect quiet hours, and monitor delivery latency and failure by provider. Notification is a projection, not the order authority.",
          "references": [
            {
              "label": "iFood order event architecture",
              "url": "https://www.gridgain.com/resources/summit/what-we-learned-supporting-1m-rpm-10-ms-latency-using-apache-ignite-ifood"
            },
            {
              "label": "Amazon SNS",
              "url": "https://docs.aws.amazon.com/sns/latest/dg/welcome.html"
            }
          ],
          "focus": "notify"
        },
        {
          "category": "Payments",
          "question": "How prevent duplicate orders from double-tap or retries?",
          "answer": "Require a client-generated idempotency key, enforce uniqueness atomically in the order service, make payment authorization idempotent, return the original order for repeated keys, and never rely on UI debounce as the only defense.",
          "references": [
            {
              "label": "Stripe idempotent requests",
              "url": "https://docs.stripe.com/api/idempotent_requests"
            },
            {
              "label": "DoorDash payment/idempotency interview reports",
              "url": "https://www.glassdoor.com/Interview/DoorDash-Software-Engineer-Interview-Questions-EI_IE813138.0,8_KO9,27.htm"
            }
          ],
          "focus": "payment"
        },
        {
          "category": "Payments",
          "question": "Design courier payout calculation.",
          "answer": "Treat delivery events as facts, normalize them into assignments and completion records, deduplicate by event ID, calculate payout rules by time window and market, produce an immutable ledger, and expose corrections as compensating entries rather than mutations.",
          "references": [
            {
              "label": "DoorDash payout interview reports",
              "url": "https://www.glassdoor.com/Interview/DoorDash-Software-Engineer-Interview-Questions-EI_IE813138.0,8_KO9,27.htm"
            },
            {
              "label": "DoorDash feature platform",
              "url": "https://careersatdoordash.com/blog/building-a-gigascale-ml-feature-store-with-redis/"
            }
          ],
          "focus": "payment"
        },
        {
          "category": "Payments",
          "question": "How handle cancellation and refund consistency?",
          "answer": "Cancellation is a business state transition, not just a payment reversal. Evaluate order state, restaurant preparation, courier assignment, customer policy, and payment authorization/capture status. Execute payment compensation through idempotent commands and reconcile asynchronously.",
          "references": [
            {
              "label": "AWS iFood financial middleware",
              "url": "https://aws.amazon.com/blogs/industries/ifood-modernizes-its-financial-middleware-to-event-driven-architecture/"
            },
            {
              "label": "Stripe payment lifecycle",
              "url": "https://docs.stripe.com/payments/paymentintents/lifecycle"
            }
          ],
          "focus": "payment"
        },
        {
          "category": "Scale",
          "question": "How handle a dinner-time traffic spike?",
          "answer": "Scale stateless read paths horizontally, cache stable discovery data, protect checkout write throughput, use queues for downstream work, degrade nonessential recommendations, and preserve payment/order correctness. Measure p95/p99 and backlog, not only CPU.",
          "references": [
            {
              "label": "iFood Kubernetes scale migration",
              "url": "https://medium.com/ifood-engineering/the-challenge-of-scale-nonstop-growth-with-kubernetes-and-helm-7a1b0ea2666f"
            },
            {
              "label": "iFood 1M RPM order events",
              "url": "https://www.gridgain.com/resources/summit/what-we-learned-supporting-1m-rpm-10-ms-latency-using-apache-ignite-ifood"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Scale",
          "question": "How shard or partition a food delivery platform?",
          "answer": "Geography is the natural first boundary: city, region, or spatial cell. Partition courier assignment and dispatch state by region; keep user and order identities globally addressable; avoid cross-region synchronous calls in the hot path.",
          "references": [
            {
              "label": "Uber H3",
              "url": "https://www.uber.com/us/en/blog/h3/"
            },
            {
              "label": "DoorDash dispatch sharding",
              "url": "https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/"
            }
          ],
          "focus": "bus"
        },
        {
          "category": "Reliability",
          "question": "What happens if restaurant connectivity is degraded?",
          "answer": "The platform cannot depend on perfect merchant connectivity. Use asynchronous event delivery, retry and polling fallbacks, circuit breakers, staleness signals, timeout policies, and clear customer-visible degradation rather than treating missing acknowledgments as success.",
          "references": [
            {
              "label": "iFood connection architecture",
              "url": "https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835"
            }
          ],
          "focus": "observability"
        },
        {
          "category": "Reliability",
          "question": "What happens if dispatch falls behind?",
          "answer": "Treat matching backlog as a production SLO problem. Measure time-to-assign and assignment queue depth, scale compute, simplify expensive optimization under load, prioritize at-risk orders, and fall back to bounded greedy assignment if needed.",
          "references": [
            {
              "label": "DoorDash next-generation dispatch",
              "url": "https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/"
            }
          ],
          "focus": "observability"
        },
        {
          "category": "Observability",
          "question": "Which metrics prove the platform is healthy?",
          "answer": "Business funnel: checkout success, restaurant acceptance time, cancellation rate, time-to-assign, pickup wait, delivery ETA error, completion rate. Technical: p99 latency, saturation, consumer lag, dispatch solver latency, cache hit rate, payment failure, provider errors.",
          "references": [
            {
              "label": "Google SRE monitoring",
              "url": "https://sre.google/sre-book/monitoring-distributed-systems/"
            },
            {
              "label": "DoorDash dispatch metrics",
              "url": "https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/"
            }
          ],
          "focus": "observability"
        },
        {
          "category": "Experimentation",
          "question": "How safely test a new dispatch or ranking algorithm?",
          "answer": "Use offline replay and simulation first, then shadow mode, then small controlled experiments by region or cohort. Guardrail metrics include cancellations, lateness, courier utilization, customer conversion, fairness, latency, and solver cost.",
          "references": [
            {
              "label": "DoorDash experiment interaction effects",
              "url": "https://careersatdoordash.com/blog/the-4-principles-doordash-used-to-increase-its-logistics-experiment-capacity-by-1000/"
            },
            {
              "label": "DoorDash OWA-RL",
              "url": "https://careersatdoordash.com/blog/aligning-dispatch-to-reality-using-reinforcement-learning-to-adapt-real-time-objective-weight/"
            }
          ],
          "focus": "dispatch"
        },
        {
          "category": "Abuse and integrity",
          "question": "How design fraud and abuse controls without blocking good users?",
          "answer": "Use layered risk evaluation: real-time features for checkout and payment decisions, asynchronous deeper analysis, adaptive friction, manual review for edge cases, and feedback loops for model quality. Optimize both fraud loss and false-positive customer impact.",
          "references": [
            {
              "label": "iFood fraud feature platform",
              "url": "https://medium.com/ifood-tech/como-o-ifood-aprimorou-a-gest%C3%A3o-de-features-para-combater-a-fraude-4d378cfe796f"
            },
            {
              "label": "DoorDash feature store",
              "url": "https://careersatdoordash.com/blog/building-a-gigascale-ml-feature-store-with-redis/"
            }
          ],
          "focus": "payment"
        },
        {
          "category": "Multi-region",
          "question": "How evolve toward multi-region resilience?",
          "answer": "Start with regional failure isolation by geography and cell-based routing. Keep hot-path dependencies local, replicate critical read data, use asynchronous cross-region replication where acceptable, and explicitly define whether orders can move regions mid-flight.",
          "references": [
            {
              "label": "AWS reliability pillar",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html"
            },
            {
              "label": "Uber H3",
              "url": "https://www.uber.com/us/en/blog/h3/"
            }
          ],
          "focus": "geoindex"
        }
      ],
      "sections": [
        {
          "title": "Evidence Map",
          "body": "### Confidence levels\n\n| Label | Meaning |\n|---|---|\n| Reported | A candidate report or public interview aggregation mentions the question or round shape. It may be biased or outdated. |\n| Official process | Company-published interview guidance or job requirements. |\n| Engineering-derived | Not necessarily asked verbatim, but strongly relevant because the company publicly operates this architecture. |\n\n### Company-specific synthesis\n\n| Company | Strongest public signals | Best preparation emphasis |\n|---|---|---|\n| iFood | Reported live architecture review, database and distributed-system depth, restaurant-rating microservice report, public event-driven and Kubernetes architecture. | Justify service boundaries, consistency, messaging, scale, failure handling, and production metrics. |\n| Uber Eats | Reported search/feed/geo questions; official H3, DeepETA, search, ranking, and real-time analytics publications. | Geo indexing, retrieval, ranking, latency, ETA, caching, freshness, and experimentation. |\n| DoorDash | Reported dispatch, tracking, payment/idempotency, practical coding/working sessions; official dispatch and feature-store publications. | Marketplace optimization, batching, real-time operations, simulation, idempotency, and safe rollout. |\n\nUse the company evidence as transfer learning. Do not assume iFood will ask a DoorDash-specific prompt, but the same marketplace primitives recur."
        },
        {
          "title": "Study System",
          "body": "### 7-day plan\n\n| Day | Focus | Output |\n|---|---|---|\n| 1 | Ordering core and state machine | Draw end-to-end flow from memory |\n| 2 | Search, feed, geo, availability | Explain pre-filtering, indexing, ranking, freshness |\n| 3 | Dispatch and batching | Explain candidates, predictions, optimization, fallback |\n| 4 | ETA and real-time tracking | Draw data path and update loop |\n| 5 | Payments, payouts, refunds, idempotency | Explain duplicate protection and compensation |\n| 6 | Scaling, reliability, observability | Prepare dinner-spike and degraded-mode stories |\n| 7 | Mock interview | 45-minute full design with strict timeboxing |\n\n### Practice scoring rubric\n\nScore each answer from 0-2 on:\n\n- requirement clarification\n- API/data-model precision\n- consistency and idempotency\n- failure handling\n- scalability reasoning\n- operational observability\n- trade-off quality\n- communication structure\n\nA total below 12/16 means redo the scenario after reviewing the relevant section."
        },
        {
          "title": "Food Delivery Design Framework",
          "body": "### Step 1: clarify the marketplace role\n\nFood delivery is a three-sided marketplace:\n\n```mermaid\nflowchart LR\n    Customer[Customer] -->|demand| Platform\n    Restaurant[Restaurant] -->|supply: food| Platform\n    Courier[Courier] -->|supply: logistics| Platform\n    Platform -->|order + ETA| Customer\n    Platform -->|order ticket| Restaurant\n    Platform -->|assignment| Courier\n```\n\nAsk:\n\n- Are we designing customer ordering, restaurant operations, courier logistics, payment, or the entire platform?\n- Which market/city scale? Peak orders per second? Couriers online? Restaurants?\n- Which latency and consistency requirements are strict?\n- Is this mobile-first? What offline/degraded behavior matters?\n\n### Step 2: state nonfunctional requirements\n\nA strong baseline:\n\n- checkout p95 under a few hundred milliseconds excluding payment-provider variance\n- order state transitions correct under retries and duplicate events\n- search/feed available even if personalization is degraded\n- dispatch decisions in seconds, with bounded solver latency\n- location tracking updated every few seconds while active\n- payment and payout operations auditable and idempotent\n- observable business funnel and technical health\n\n### Step 3: draw write path before read path\n\nThe write path protects correctness:\n\n```text\ncheckout -> authorize payment -> create order -> place with restaurant\n       -> accept/prepare -> assign courier -> pickup -> deliver -> settle\n```\n\nRead paths can be specialized:\n\n- customer order status projection\n- restaurant active-order projection\n- courier assignment projection\n- search/discovery index\n- analytics and ML feature pipelines"
        },
        {
          "title": "Domain Model and Order State Machine",
          "body": "### Core entities\n\n| Entity | Important fields |\n|---|---|\n| Customer | identity, addresses, payment instruments, preferences |\n| Restaurant | location, hours, menu, capacity, preparation profile, status |\n| Courier | location, vehicle type, availability, active assignments |\n| Order | customer, restaurant, items, price, state, timestamps, cancellation policy |\n| Assignment | order or batch, courier, state, timestamps, route constraints |\n| Payment | authorization, capture, refund, provider references, ledger entries |\n| Payout | courier ledger entries, adjustments, settlement period |\n\n### State machine\n\n```mermaid\nstateDiagram-v2\n    [*] --> Created\n    Created --> PaymentPending\n    PaymentPending --> Placed: authorized\n    PaymentPending --> Cancelled: payment failed\n    Placed --> Accepted: restaurant accepts\n    Placed --> Cancelled: timeout or rejection\n    Accepted --> Preparing\n    Preparing --> ReadyForPickup\n    ReadyForPickup --> CourierAssigned\n    CourierAssigned --> PickedUp\n    PickedUp --> Delivered\n    Accepted --> Cancelled: policy-dependent\n    Preparing --> Cancelled: exceptional compensation\n    CourierAssigned --> Cancelled: exceptional compensation\n    Delivered --> Refunded: partial or full\n```\n\nSenior-level points:\n\n- The exact state names matter less than explicit ownership and legal transitions.\n- Events are facts after committed transitions, not commands that bypass validation.\n- Cancellation and refund are compensating workflows, not simple boolean flags.\n- Batching may require assignment states that span multiple orders."
        },
        {
          "title": "End-to-End Ordering Architecture",
          "body": "```mermaid\nflowchart LR\n    C[Customer app] --> GW[API gateway/BFF]\n    R[Restaurant app/device] --> GW\n    D[Courier app] --> GW\n    GW --> DIS[Discovery/read APIs]\n    GW --> ORD[Order service]\n    GW --> PAY[Payment service]\n    GW --> DSP[Dispatch service]\n    ORD --> DB[(Order database)]\n    PAY --> PDB[(Payment ledger)]\n    ORD --> BUS[[Event bus]]\n    PAY --> BUS\n    DSP --> BUS\n    BUS --> PROJ[Read projections]\n    BUS --> NT[Notification workers]\n    BUS --> AN[Analytics/ML pipelines]\n    DSP --> GEO[Geo/location index]\n    DSP --> ETA[ETA/ML services]\n    PROJ --> CACHE[(Low-latency cache/read store)]\n```\n\n### Key boundary decisions\n\n| Boundary | Why separate? | Main risk |\n|---|---|---|\n| Order vs Payment | Order state and money movement have different consistency and provider-integration concerns. | distributed transaction complexity |\n| Order vs Dispatch | Assignment has optimization, location, and courier-state concerns. | circular dependency if dispatch commands order state directly |\n| Write model vs read projection | Reads need denormalization, search, caching, and latency. | stale or inconsistent user-facing projections |\n| Notification vs order | Notification is fan-out and provider integration. | duplicate or misleading notifications |"
        },
        {
          "title": "Restaurant Search, Home Feed, and Availability",
          "body": "### Retrieval architecture\n\nA production retrieval path usually has stages:\n\n1. **Hard filters:** geography, open/closed, delivery radius, fulfillment type, catalog availability.\n2. **Candidate retrieval:** lexical inverted index and/or vector nearest-neighbor retrieval.\n3. **Ranking:** relevance, conversion, quality, price, ETA, personalization, diversity.\n4. **Business logic:** promotions, ads, operational constraints, fairness, experimentation.\n5. **Hydration/presentation:** menu snippets, images, badges, delivery fee, final ETA.\n\nUber's delivery-search publication is useful because it separates query/document embedding generation, versioned offline artifacts, vector indexes, lexical fields, boolean pre-filters, approximate-nearest-neighbor tuning, and micro-ranking. The interview takeaway: semantic search is a serving system, not just a model.\n\n### Geospatial indexing\n\nUse H3 or equivalent spatial cells as a canonical interview reference:\n\n- index restaurant and courier locations into cells\n- query neighboring rings for nearby candidates\n- choose resolution based on density and delivery radius\n- combine spatial filtering with exact distance/travel-time refinement\n\nH3 is not a complete search architecture. It is a partitioning and indexing primitive.\n\n### Feed design\n\nThe home feed differs from search:\n\n- search has explicit intent\n- feed needs candidate generation and ranking without a query\n- feed must balance relevance, diversity, conversion, delivery time, promotions, and supply health\n- availability and ETA must remain fresh even if personalization is cached"
        },
        {
          "title": "Dispatch, Courier Assignment, and ETA",
          "body": "### Dispatch pipeline\n\n```mermaid\nflowchart TB\n    O[New or updated orders] --> CG[Candidate generation]\n    C[Available couriers] --> CG\n    CG --> PRED[Prediction layer]\n    PRED --> OPT[Assignment optimization]\n    OPT --> OFFER[Courier offer/assignment]\n    OFFER --> MON[Monitoring and reoptimization]\n    PRED --> Fstore[Feature store / real-time state]\n    GEO[Spatial index] --> CG\n```\n\n### Decision variables\n\n- predicted food-ready time\n- courier travel time to restaurant\n- courier acceptance probability\n- wait time at restaurant\n- delivery travel time\n- batching compatibility\n- courier utilization and fairness\n- customer lateness cost\n\n### Why not simple nearest courier?\n\nNearest courier ignores preparation time, direction, batching, acceptance behavior, vehicle type, order value, and downstream marketplace effects. Greedy assignment can be a fallback, but mature dispatch usually uses prediction plus optimization or learning-based policies.\n\n### ETA architecture\n\nETA should be treated as a versioned data product:\n\n- inputs: distance, route, historical travel, restaurant preparation, time-of-day, courier state\n- outputs: point estimate plus uncertainty or range internally\n- consumers: checkout promise, dispatch optimization, customer tracking, support automation\n- feedback: observed actual events train and evaluate future predictions"
        },
        {
          "title": "Real-Time Tracking and Notifications",
          "body": "### Location pipeline\n\n```text\ncourier app -> location ingestion -> validation/throttle\n            -> latest-position store -> tracking fan-out\n            -> event stream -> ETA updates + analytics\n```\n\nImportant decisions:\n\n- update frequency adaptive to movement and battery\n- privacy and authorization for who can view location\n- interpolation and stale-location indicators\n- reconnection and missed-update recovery\n- WebSocket connection sharding and heartbeat\n- push notification fallback for background/offline customers\n\n### Notification consistency\n\nDo not make notification delivery part of the order-state transaction. Emit committed state events, then a notification service deduplicates and fans out. Track provider errors and end-to-end delay. If notifications fail, order state still must be correct in the app/API."
        },
        {
          "title": "Payments, Payouts, Refunds, and Idempotency",
          "body": "### Duplicate order defense\n\n```mermaid\nsequenceDiagram\n    participant App\n    participant OrderAPI\n    participant DB\n    participant Payment\n    App->>OrderAPI: POST /orders + Idempotency-Key\n    OrderAPI->>DB: insert unique idempotency record\n    alt first attempt\n        OrderAPI->>Payment: authorize idempotently\n        Payment-->>OrderAPI: authorization result\n        OrderAPI-->>App: order created\n    else retry with same key\n        OrderAPI->>DB: load original result\n        OrderAPI-->>App: original order response\n    end\n```\n\n### Payout design principles\n\n- source events immutable and deduplicated\n- payout calculations deterministic and replayable\n- ledger entries immutable; corrections are compensating entries\n- market-specific rules versioned by effective time\n- disputes/audits traceable to source events\n- settlement batch and real-time balance projection separated"
        },
        {
          "title": "Scaling, Reliability, and Observability",
          "body": "### Bottleneck ladder\n\n| Layer | Typical bottleneck | Control |\n|---|---|---|\n| Edge/BFF | connection count, payload hydration, auth overhead | horizontal scale, caching, compression, rate limits |\n| Search/feed | retrieval latency, index size, ranking cost | pre-filters, quantization, short TTL cache, degraded ranking |\n| Checkout write | database contention, payment latency | idempotency, bounded concurrency, async downstream work |\n| Event pipeline | backlog, hot partitions, poison messages | partitioning by aggregate/region, lag alerts, DLQ, replay |\n| Dispatch | solver latency, candidate explosion | regional shards, bounded candidates, simplified fallback |\n| Database | write hotspots, connection exhaustion | schema/index design, partitioning, pool tuning, read replicas |\n\n### Degradation strategy\n\nPreserve, in order:\n\n1. payment/order correctness\n2. active order tracking and support visibility\n3. restaurant and courier operations\n4. new checkout availability\n5. personalized search/feed quality\n6. nonessential analytics and recommendations\n\nNever silently sacrifice money correctness to preserve throughput.\n\n### Incident metrics\n\n- checkout conversion and failure rate\n- payment authorization/capture mismatch\n- restaurant acceptance latency\n- time-to-assign couriers\n- pickup wait and delivery lateness\n- cancellation/refund rate and reason\n- event lag and projection freshness\n- tracking staleness\n- p95/p99 API and solver latency"
        },
        {
          "title": "Company-Specific Practice Prompts",
          "body": "### iFood practice set\n\n1. Design the restaurant-rating microservice reported publicly.\n2. Design restaurant order notification and acceptance under unreliable merchant connectivity.\n3. Design order event processing at very high request volume.\n4. Modernize a financial middleware monolith into event-driven services without losing auditability.\n5. Design PostgreSQL-backed restaurant/menu search with geo filters and high TPS.\n\n### Uber Eats practice set\n\n1. Design food search across stores, dishes, and grocery items.\n2. Design the home feed under strict latency and freshness constraints.\n3. Design geo indexing for restaurants, customers, and couriers.\n4. Design ETA prediction and continuous updates.\n5. Design real-time analytics for marketplace supply/demand.\n\n### DoorDash practice set\n\n1. Design courier-order matching with batching.\n2. Decide when to dispatch a courier using predicted ready time.\n3. Design live courier tracking and customer updates.\n4. Design duplicate-safe checkout, cancellation, refund, and payout.\n5. Evolve dispatch from a monolithic greedy implementation to a scalable optimization platform."
        }
      ],
      "references": [
        {
          "label": "iFood backend interview reports",
          "url": "https://www.glassdoor.com.br/Entrevista/iFood-Backend-Software-Engineer-Perguntas-entrevista-EI_IE1396166.0,5_KO6,31.htm"
        },
        {
          "label": "iFood process synthesis",
          "url": "https://entrevia.app/pt/entrevistas/ifood"
        },
        {
          "label": "Restaurant-rating question report",
          "url": "https://www.glassdoor.com.br/Entrevista/Desenhe-a-arquitetura-e-os-contratos-de-API-do-microsservi%C3%A7o-de-avalia%C3%A7%C3%B5es-contemplando-listagem-de-avalia%C3%A7%C3%B5es-m%C3%A9dia-do-r-QTN_9045417.htm"
        },
        {
          "label": "Uber design interview guidance",
          "url": "https://www.uber.com/blog/how-to-rock-an-engineering-manager-interview/"
        },
        {
          "label": "DoorDash interview preparation",
          "url": "https://careersatdoordash.com/blog/how-to-prepare-for-a-technical-interview/"
        },
        {
          "label": "iFood connection architecture",
          "url": "https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835"
        },
        {
          "label": "AWS iFood event-driven modernization",
          "url": "https://aws.amazon.com/blogs/industries/ifood-modernizes-its-financial-middleware-to-event-driven-architecture/"
        },
        {
          "label": "iFood Gateway Core state machine",
          "url": "https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835"
        },
        {
          "label": "Uber Delivery Search platform",
          "url": "https://www.uber.com/us/en/blog/evolution-and-scale-of-ubers-delivery-search-platform/"
        },
        {
          "label": "iFood PostgreSQL search",
          "url": "https://www.postgresql.eu/events/pgconfeu2019/schedule/session/2795-building-ifoods-content-search-platform-with-postgresql/"
        },
        {
          "label": "Uber delivery search",
          "url": "https://www.uber.com/us/en/blog/evolution-and-scale-of-ubers-delivery-search-platform/"
        },
        {
          "label": "Uber Eats recommendations",
          "url": "https://www.uber.com/us/en/blog/uber-eats-recommending-marketplace/"
        },
        {
          "label": "iFood order-notification scale",
          "url": "https://www.gridgain.com/resources/summit/what-we-learned-supporting-1m-rpm-10-ms-latency-using-apache-ignite-ifood"
        },
        {
          "label": "DoorDash DeepRed",
          "url": "https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/"
        },
        {
          "label": "DoorDash next-generation dispatch",
          "url": "https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/"
        },
        {
          "label": "DoorDash dispatch timing research",
          "url": "https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/"
        },
        {
          "label": "DoorDash reinforcement learning dispatch",
          "url": "https://careersatdoordash.com/blog/aligning-dispatch-to-reality-using-reinforcement-learning-to-adapt-real-time-objective-weight/"
        },
        {
          "label": "Uber DeepETA",
          "url": "https://www.uber.com/us/en/blog/deepeta-how-uber-predicts-arrival-times/"
        },
        {
          "label": "DoorDash dispatch ML",
          "url": "https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/"
        },
        {
          "label": "DoorDash real-time tracking interview reports",
          "url": "https://www.glassdoor.com/Interview/DoorDash-Software-Engineer-Interview-Questions-EI_IE813138.0,8_KO9,27.htm"
        },
        {
          "label": "Redis geospatial",
          "url": "https://redis.io/docs/latest/develop/data-types/geospatial/"
        },
        {
          "label": "WebSocket RFC",
          "url": "https://datatracker.ietf.org/doc/html/rfc6455"
        },
        {
          "label": "Firebase Cloud Messaging",
          "url": "https://firebase.google.com/docs/cloud-messaging"
        },
        {
          "label": "iFood order event architecture",
          "url": "https://www.gridgain.com/resources/summit/what-we-learned-supporting-1m-rpm-10-ms-latency-using-apache-ignite-ifood"
        },
        {
          "label": "Amazon SNS",
          "url": "https://docs.aws.amazon.com/sns/latest/dg/welcome.html"
        },
        {
          "label": "Stripe idempotent requests",
          "url": "https://docs.stripe.com/api/idempotent_requests"
        },
        {
          "label": "DoorDash payment/idempotency interview reports",
          "url": "https://www.glassdoor.com/Interview/DoorDash-Software-Engineer-Interview-Questions-EI_IE813138.0,8_KO9,27.htm"
        },
        {
          "label": "DoorDash payout interview reports",
          "url": "https://www.glassdoor.com/Interview/DoorDash-Software-Engineer-Interview-Questions-EI_IE813138.0,8_KO9,27.htm"
        },
        {
          "label": "DoorDash feature platform",
          "url": "https://careersatdoordash.com/blog/building-a-gigascale-ml-feature-store-with-redis/"
        },
        {
          "label": "AWS iFood financial middleware",
          "url": "https://aws.amazon.com/blogs/industries/ifood-modernizes-its-financial-middleware-to-event-driven-architecture/"
        },
        {
          "label": "Stripe payment lifecycle",
          "url": "https://docs.stripe.com/payments/paymentintents/lifecycle"
        },
        {
          "label": "iFood Kubernetes scale migration",
          "url": "https://medium.com/ifood-engineering/the-challenge-of-scale-nonstop-growth-with-kubernetes-and-helm-7a1b0ea2666f"
        },
        {
          "label": "iFood 1M RPM order events",
          "url": "https://www.gridgain.com/resources/summit/what-we-learned-supporting-1m-rpm-10-ms-latency-using-apache-ignite-ifood"
        },
        {
          "label": "Uber H3",
          "url": "https://www.uber.com/us/en/blog/h3/"
        },
        {
          "label": "DoorDash dispatch sharding",
          "url": "https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/"
        },
        {
          "label": "Google SRE monitoring",
          "url": "https://sre.google/sre-book/monitoring-distributed-systems/"
        },
        {
          "label": "DoorDash dispatch metrics",
          "url": "https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/"
        },
        {
          "label": "DoorDash experiment interaction effects",
          "url": "https://careersatdoordash.com/blog/the-4-principles-doordash-used-to-increase-its-logistics-experiment-capacity-by-1000/"
        },
        {
          "label": "DoorDash OWA-RL",
          "url": "https://careersatdoordash.com/blog/aligning-dispatch-to-reality-using-reinforcement-learning-to-adapt-real-time-objective-weight/"
        },
        {
          "label": "iFood fraud feature platform",
          "url": "https://medium.com/ifood-tech/como-o-ifood-aprimorou-a-gest%C3%A3o-de-features-para-combater-a-fraude-4d378cfe796f"
        },
        {
          "label": "DoorDash feature store",
          "url": "https://careersatdoordash.com/blog/building-a-gigascale-ml-feature-store-with-redis/"
        },
        {
          "label": "AWS reliability pillar",
          "url": "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html"
        }
      ],
      "visuals": [
        {
          "id": "default",
          "title": "Food Delivery System Design visual model",
          "diagram": "../diagrams/system-design-lab-food-delivery-platform.html",
          "nodes": [
            {
              "id": "customer",
              "label": "Customer",
              "sublabel": "browses + orders",
              "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
              "type": "external"
            },
            {
              "id": "restaurant",
              "label": "Restaurant",
              "sublabel": "accepts + prepares",
              "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
              "type": "external"
            },
            {
              "id": "courier",
              "label": "Courier",
              "sublabel": "moves + delivers",
              "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
              "type": "external"
            },
            {
              "id": "gateway",
              "label": "API Gateway",
              "sublabel": "auth + routing",
              "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
              "type": "backend"
            },
            {
              "id": "catalog",
              "label": "Catalog Service",
              "sublabel": "menus + availability",
              "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
              "type": "backend"
            },
            {
              "id": "searchidx",
              "label": "Search Index",
              "sublabel": "geo + lexical + vector",
              "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
              "type": "database"
            },
            {
              "id": "geoindex",
              "label": "Geo Index",
              "sublabel": "H3/cells + distance",
              "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
              "type": "database"
            },
            {
              "id": "orderapi",
              "label": "Order Service",
              "sublabel": "state machine owner",
              "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
              "type": "backend"
            },
            {
              "id": "orderdb",
              "label": "Order DB",
              "sublabel": "canonical order state",
              "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
              "type": "database"
            },
            {
              "id": "payment",
              "label": "Payment Service",
              "sublabel": "authorize/capture/refund",
              "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
              "type": "external"
            },
            {
              "id": "ledger",
              "label": "Payment Ledger",
              "sublabel": "auditable money facts",
              "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
              "type": "cloud"
            },
            {
              "id": "bus",
              "label": "Event Bus",
              "sublabel": "order/payment events",
              "explanation": "Publish facts only after committed state changes. Event consumers build restaurant tickets, read projections, history, analytics, and downstream workflows. Handle duplicates, ordering, lag, replay, and poison messages explicitly.",
              "type": "messagebus"
            },
            {
              "id": "cache",
              "label": "Read Projections",
              "sublabel": "status + history + cache",
              "explanation": "Publish facts only after committed state changes. Event consumers build restaurant tickets, read projections, history, analytics, and downstream workflows. Handle duplicates, ordering, lag, replay, and poison messages explicitly.",
              "type": "database"
            },
            {
              "id": "dispatch",
              "label": "Dispatch Engine",
              "sublabel": "match + batch + optimize",
              "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
              "type": "backend"
            },
            {
              "id": "eta",
              "label": "ETA Service",
              "sublabel": "prep + travel prediction",
              "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
              "type": "backend"
            },
            {
              "id": "tracking",
              "label": "Tracking Service",
              "sublabel": "live courier positions",
              "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
              "type": "backend"
            },
            {
              "id": "notify",
              "label": "Notification Service",
              "sublabel": "push/SMS/email updates",
              "explanation": "Scale stateless reads, protect write correctness, degrade personalization before checkout, observe business funnel metrics and consumer lag, and define fallbacks for restaurant, payment, dispatch, and notification failures.",
              "type": "backend"
            },
            {
              "id": "observability",
              "label": "Observability",
              "sublabel": "SLOs + funnel + lag",
              "explanation": "Scale stateless reads, protect write correctness, degrade personalization before checkout, observe business funnel metrics and consumer lag, and define fallbacks for restaurant, payment, dispatch, and notification failures.",
              "type": "cloud"
            }
          ]
        }
      ],
      "diagramNodes": [
        {
          "id": "customer",
          "label": "Customer",
          "sublabel": "browses + orders",
          "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
          "type": "external"
        },
        {
          "id": "restaurant",
          "label": "Restaurant",
          "sublabel": "accepts + prepares",
          "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
          "type": "external"
        },
        {
          "id": "courier",
          "label": "Courier",
          "sublabel": "moves + delivers",
          "explanation": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements.",
          "type": "external"
        },
        {
          "id": "gateway",
          "label": "API Gateway",
          "sublabel": "auth + routing",
          "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
          "type": "backend"
        },
        {
          "id": "catalog",
          "label": "Catalog Service",
          "sublabel": "menus + availability",
          "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
          "type": "backend"
        },
        {
          "id": "searchidx",
          "label": "Search Index",
          "sublabel": "geo + lexical + vector",
          "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
          "type": "database"
        },
        {
          "id": "geoindex",
          "label": "Geo Index",
          "sublabel": "H3/cells + distance",
          "explanation": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes.",
          "type": "database"
        },
        {
          "id": "orderapi",
          "label": "Order Service",
          "sublabel": "state machine owner",
          "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
          "type": "backend"
        },
        {
          "id": "orderdb",
          "label": "Order DB",
          "sublabel": "canonical order state",
          "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
          "type": "database"
        },
        {
          "id": "payment",
          "label": "Payment Service",
          "sublabel": "authorize/capture/refund",
          "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
          "type": "external"
        },
        {
          "id": "ledger",
          "label": "Payment Ledger",
          "sublabel": "auditable money facts",
          "explanation": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records.",
          "type": "cloud"
        },
        {
          "id": "bus",
          "label": "Event Bus",
          "sublabel": "order/payment events",
          "explanation": "Publish facts only after committed state changes. Event consumers build restaurant tickets, read projections, history, analytics, and downstream workflows. Handle duplicates, ordering, lag, replay, and poison messages explicitly.",
          "type": "messagebus"
        },
        {
          "id": "cache",
          "label": "Read Projections",
          "sublabel": "status + history + cache",
          "explanation": "Publish facts only after committed state changes. Event consumers build restaurant tickets, read projections, history, analytics, and downstream workflows. Handle duplicates, ordering, lag, replay, and poison messages explicitly.",
          "type": "database"
        },
        {
          "id": "dispatch",
          "label": "Dispatch Engine",
          "sublabel": "match + batch + optimize",
          "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
          "type": "backend"
        },
        {
          "id": "eta",
          "label": "ETA Service",
          "sublabel": "prep + travel prediction",
          "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
          "type": "backend"
        },
        {
          "id": "tracking",
          "label": "Tracking Service",
          "sublabel": "live courier positions",
          "explanation": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations.",
          "type": "backend"
        },
        {
          "id": "notify",
          "label": "Notification Service",
          "sublabel": "push/SMS/email updates",
          "explanation": "Scale stateless reads, protect write correctness, degrade personalization before checkout, observe business funnel metrics and consumer lag, and define fallbacks for restaurant, payment, dispatch, and notification failures.",
          "type": "backend"
        },
        {
          "id": "observability",
          "label": "Observability",
          "sublabel": "SLOs + funnel + lag",
          "explanation": "Scale stateless reads, protect write correctness, degrade personalization before checkout, observe business funnel metrics and consumer lag, and define fallbacks for restaurant, payment, dispatch, and notification failures.",
          "type": "cloud"
        }
      ]
    }
  ]
};
