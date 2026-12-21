# Account Management App Data Flow

The console menu dispatches balance, credit, and debit requests to `Operations`. `DataProgram` keeps the account balance in working storage for the duration of the program.

## COBOL Source Files

### data.cob

This file manages the account balance data. It stores the current account balance in working storage and provides the data used by the accounting operations.

### main.cob

This file contains the main program and controls the application's menu. It displays the available options, accepts the user's choice, and dispatches requests to the appropriate operations. It also handles invalid choices and exits the application when requested.

### operations.cob

This file contains the account operations. It handles balance enquiries, credits, and debits. It retrieves and updates the account balance and checks whether sufficient funds are available before processing a debit.

## Node.js Application

The migrated console application is in `src/accounting/index.js`. Run it from that directory with `npm start`, or launch it with the **Run Accounting Application** VS Code configuration. It keeps the initial `1000.00` balance in memory for the process, supports the same menu operations, and resets the balance when restarted. Amounts use two-decimal cent arithmetic and are limited to the COBOL field's maximum value.


```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram
    participant Ops as Operations
    participant Data as DataProgram

    loop Until the user exits
        Main->>User: Display menu and prompt for choice
        User->>Main: Enter choice
        alt View balance (choice 1)
            Main->>Ops: TOTAL
            Ops->>Data: READ balance
            Data-->>Ops: Current balance
            Ops-->>User: Display current balance
        else Credit account (choice 2)
            Main->>Ops: CREDIT
            Ops->>User: Prompt for credit amount
            User->>Ops: Enter amount
            Ops->>Data: READ balance
            Data-->>Ops: Current balance
            Ops->>Ops: Add amount to balance
            Ops->>Data: WRITE updated balance
            Data-->>Ops: Store updated balance
            Ops-->>User: Display new balance
        else Debit account (choice 3)
            Main->>Ops: DEBIT
            Ops->>User: Prompt for debit amount
            User->>Ops: Enter amount
            Ops->>Data: READ balance
            Data-->>Ops: Current balance
            alt Sufficient funds
                Ops->>Ops: Subtract amount from balance
                Ops->>Data: WRITE updated balance
                Data-->>Ops: Store updated balance
                Ops-->>User: Display new balance
            else Insufficient funds
                Ops-->>User: Display insufficient-funds message
            end
        else Exit (choice 4)
            Main->>Main: Stop menu loop
            Main-->>User: Display goodbye message
        else Invalid choice
            Main-->>User: Display invalid-choice message
        end
    end
```