import { useEffect, useState } from "react";
import "./App.css";
import IncomeSection from "./components/IncomeSection";
import TaxSection from "./components/TaxSection";
import ExpensesSection from "./components/ExpensesSection";
import SavingsSection from "./components/SavingsSection";
import HelpSection from "./components/HelpSection";
import PosNegButton from "./components/PosNegButton";

import { useTaxCalculator } from "./hooks/useTaxCalculator.js";

//TODO: Tidy up this enormous messy tangle of code. Refactoring, Components and more.
export default function App() {
  // --- --- --- --- --- Income --- --- --- --- ---
  // --- --- User Income --- ----
  const [userIncome, setUserIncome] = useState(() => {
    return JSON.parse(localStorage.getItem("userIncome")) || 0;
  });
  const { usersTaxableIncome, nationalInsurancePayments, taxPaid, annualTakeHome, monthlyTakeHome } = useTaxCalculator(userIncome);

  const [incomeVisible, setIncomeVisible] = useState(true);

  // --- --- Taxable Income --- ---
  const [taxVisible, setTaxVisible] = useState(false);

  // --- --- --- --- --- Functions --- --- --- ---
  // --- --- Add Expenses / Savings --- ---
  // https://dev.to/okafor__mary/how-to-dynamically-add-input-fields-on-button-click-in-reactjs-5298
  // --- Expenses States
  const defaultExpense = { expenseName: "", expenseValue: 0 };
  const [expenses, setExpenses] = useState(() => {
    return JSON.parse(localStorage.getItem("expenses")) || [defaultExpense];
  });
  const [expensesTotal, setExpensesTotal] = useState(0);
  const [expensesVisible, setExpensesVisible] = useState(false);
  // --- Savings States
  const savingsTypes = ["Saving", "Investment", "Personal Pension"];
  const defaultSavings = {
    savingName: "",
    savingValue: 0,
    savingType: savingsTypes[0],
    savingLocation: "Bank ISA",
  };
  const [savings, setSavings] = useState(() => {
    return JSON.parse(localStorage.getItem("savings")) || [defaultSavings];
  });
  const [savingsTotal, setSavingsTotal] = useState(0);
  const [savingsVisible, setSavingsVisible] = useState(false);

  function addNewField(type) {
    // 'type' means is it an expense or saving?
    type == "expense"
      ? setExpenses([...expenses, defaultExpense])
      : setSavings([...savings, defaultSavings]);
  }

  // This detects when there is a change to the 'expenses' array and ensures that the 'total value' calculation is up to date:
  useEffect(() => {
    let total = 0;
    for (let i = 0; i < expenses.length; i++) {
      total = total + parseFloat(expenses[i].expenseValue);
    }
    setExpensesTotal(total);
  }, [expenses]);

  // This detects when there is a change to the 'savings' array and ensures that the 'total value' calculation is up to date:
  useEffect(() => {
    let total = 0;
    for (let i = 0; i < savings.length; i++) {
      total = total + parseFloat(savings[i].savingValue);
    }
    setSavingsTotal(total);
  }, [savings]);

  const handleTypeChange = (event, index, type) => {
    const handleChange = (list, setList, valueKey) => {
      const updatedList = list.map((item, i) => {
        if (i === index) {
          if (event.target.name == valueKey && event.target.value == "") {
            return {
              ...item,
              [event.target.name]: 0,
            };
          }
          return {
            ...item,
            [event.target.name]: event.target.value.replace(/^0+/, ""),
          };
        } else {
          return item;
        }
      });

      setList(updatedList);
    };

    if (type === "expense") {
      handleChange(expenses, setExpenses, "expenseValue");
    }
    if (type === "saving") {
      {
        handleChange(savings, setSavings, "savingValue");
      }
    }
  };

  const handleDeleteType = (index, type) => {
    if (type == "expense") {
      const newArray = [...expenses];
      newArray.splice(index, 1);
      setExpenses(newArray);
    } else {
      const newArray = [...savings];
      newArray.splice(index, 1);
      setSavings(newArray);
    }
  };

  // --- --- --- --- --- Local Storage --- --- --- ---
  useEffect(() => {
    localStorage.setItem("userIncome", JSON.stringify(userIncome));
  }, [userIncome]);

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("savings", JSON.stringify(savings));
  }, [savings]);

  // --- --- --- --- --- Reset --- --- --- ---
  const [resetVisible, setResetVisible] = useState(false);
  function resetAllStats() {
    setUserIncome(0);
    setExpenses([defaultExpense]);
    setSavings([defaultSavings]);
    setExpensesVisible(false);
    setSavingsVisible(false);
    setResetVisible(false);
  }

  // --- --- --- --- --- Main Return --- --- --- ---
  return (
    <div className="whole-page flex gap-4 flex-col p-2 items-center bg-slate-600 w-dvw min-h-dvh">
      <h1 className=" text-slate-100 text-6xl">Play Money</h1>
      <HelpSection />
      <IncomeSection
        setIncomeVisible={setIncomeVisible}
        incomeVisible={incomeVisible}
        userIncome={userIncome}
        setUserIncome={setUserIncome}
        annualTakeHome={annualTakeHome}
        monthlyTakeHome={monthlyTakeHome}
      />

      {userIncome == 0 ? (
        <div className="flex flex-col gap-2 items-center justify-center min-h-20 mt-16 bg-green-900 text-white border border-black border-solid p-2 rounded-md w-full">
          <p className="text-2xl font-light text-orange-300">
            Enter your income above
          </p>
        </div>
      ) : (
        <>
          <TaxSection
            setTaxVisible={setTaxVisible}
            taxVisible={taxVisible}
            usersTaxableIncome={usersTaxableIncome}
            nationalInsurancePayments={nationalInsurancePayments}
            taxPaid={taxPaid}
          />

          <ExpensesSection
            setExpensesVisible={setExpensesVisible}
            expensesVisible={expensesVisible}
            expenses={expenses}
            handleTypeChange={handleTypeChange}
            handleDeleteType={handleDeleteType}
            addNewField={addNewField}
            expensesTotal={expensesTotal}
            monthlyTakeHome={monthlyTakeHome}
          />

          <SavingsSection
            setSavingsVisible={setSavingsVisible}
            savingsVisible={savingsVisible}
            savings={savings}
            savingsTotal={savingsTotal}
            savingsTypes={savingsTypes}
            handleTypeChange={handleTypeChange}
            handleDeleteType={handleDeleteType}
            addNewField={addNewField}
            expensesTotal={expensesTotal}
            monthlyTakeHome={monthlyTakeHome}
          />

          {!resetVisible ? (
            <PosNegButton
              text="Reset All?"
              onClickFunction={() => setResetVisible(!resetVisible)}
              positive={false}
            />
          ) : (
            ""
          )}
          {resetVisible ? (
            <div className="flex gap-10">
              <PosNegButton
                text="Actually Reset!"
                onClickFunction={resetAllStats}
                positive={false}
              />

              <PosNegButton
                text="No!"
                onClickFunction={() => setResetVisible(!resetVisible)}
                positive={true}
              />
            </div>
          ) : (
            ""
          )}
        </>
      )}
    </div>
  );
}
