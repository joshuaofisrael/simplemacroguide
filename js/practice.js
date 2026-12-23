(function () {
  "use strict";

  var root = document.getElementById("exam-app");
  if (!root) return;

  var STORE_KEY = "smg-macro-graph-exam-v1";
  var MODELS = [
    { id: "adas", name: "AD/AS" },
    { id: "mm", name: "Money market" },
    { id: "lf", name: "Loanable funds" },
    { id: "pc", name: "Phillips curve" },
    { id: "fx", name: "Foreign exchange" }
  ];
  var MODEL_ORDER = ["adas", "mm", "lf", "pc", "fx"];

  var SCENARIOS = [
    {
      id: "adas-canal-spend",
      model: "adas",
      unit: "Unit 3",
      skill: "Draw a labelled AD/AS graph, shift aggregate demand, and state the short run result.",
      title: "Canal towns raise public works spending",
      scenario: "In the invented economy of Canal Reach, the legislature funds a harbour rebuild. Classroom accounts put the extra spending at 40 billion canal marks this year. Households and firms have not changed their other plans. Wages are still sticky. Potential output has not moved.",
      y: "Price level",
      x: "Real GDP",
      yChoices: ["Price level", "Price of canal marks", "Nominal interest rate", "Inflation rate"],
      xChoices: ["Real GDP", "Quantity of canal marks", "Unemployment rate", "Quantity of money"],
      shiftChoices: [
        { id: "ad-right", label: "Shift aggregate demand to the right" },
        { id: "ad-left", label: "Shift aggregate demand to the left" },
        { id: "sras-right", label: "Shift short run aggregate supply to the right" },
        { id: "sras-left", label: "Shift short run aggregate supply to the left" }
      ],
      shift: "ad-right",
      consequences: [
        { id: "a", label: "The price level rises, real GDP rises, and unemployment falls in the short run." },
        { id: "b", label: "The price level falls and real GDP rises." },
        { id: "c", label: "The nominal interest rate falls and the money supply rises." },
        { id: "d", label: "The real interest rate rises and private investment falls." }
      ],
      answer: "a",
      hints: [
        "This is a spending shock for the whole economy, not a single goods market and not a financial market.",
        "Government purchases are a part of aggregate demand. Draw AD/AS with the price level on the vertical axis and real GDP on the horizontal axis.",
        "Shift AD to the right. In the short run the price level and real GDP both rise, so unemployment falls."
      ],
      key: "Use AD/AS. Label the vertical axis Price level and the horizontal axis Real GDP. Shift AD right. Short run result: higher price level, higher real GDP, lower unemployment. The 40 billion figure is invented for this drill. It is not a budget release."
    },
    {
      id: "adas-mill-power",
      model: "adas",
      unit: "Unit 3",
      skill: "Show a negative supply shock and distinguish stagflation from a demand slump.",
      title: "A mill region loses cheap power",
      scenario: "Foundries in the invented Mill District lose a long power contract. Energy costs jump. Firms cut output at every price level. Spending plans have not changed yet. The vertical long run supply line stays where it was.",
      y: "Price level",
      x: "Real GDP",
      yChoices: ["Price level", "Real interest rate", "Inflation rate", "Price of one foundry good"],
      xChoices: ["Real GDP", "Quantity of steel", "Unemployment rate", "Quantity of loanable funds"],
      shiftChoices: [
        { id: "sras-left", label: "Shift short run aggregate supply to the left" },
        { id: "sras-right", label: "Shift short run aggregate supply to the right" },
        { id: "ad-left", label: "Shift aggregate demand to the left" },
        { id: "ad-right", label: "Shift aggregate demand to the right" }
      ],
      shift: "sras-left",
      consequences: [
        { id: "a", label: "The price level rises and real GDP falls. That pairing is stagflation." },
        { id: "b", label: "The price level falls and real GDP falls." },
        { id: "c", label: "Unemployment falls and inflation falls along a Phillips curve." },
        { id: "d", label: "The currency appreciates and net exports rise." }
      ],
      answer: "a",
      hints: [
        "A cost increase that hits producers is a supply event for the whole economy.",
        "Use AD/AS. Short run aggregate supply moves when input costs change. Aggregate demand has not moved yet.",
        "Shift SRAS left. The price level rises and real GDP falls. A left shift of AD would lower the price level, so that is the wrong picture."
      ],
      key: "Use AD/AS. Price level vertical, real GDP horizontal. Shift SRAS left. Price level up, real GDP down: stagflation. A demand slump would lower both real GDP and the price level."
    },
    {
      id: "adas-household-caution",
      model: "adas",
      unit: "Unit 3",
      skill: "Show a negative demand shock and the short run gap it opens.",
      title: "Households postpone big purchases",
      scenario: "In the invented lake economy of North Quay, surveys show households putting off cars and renovations. Consumption falls at every price level. Taxes, government spending, and input costs are unchanged. Wages have not yet adjusted.",
      y: "Price level",
      x: "Real GDP",
      yChoices: ["Price level", "Nominal interest rate", "Inflation rate", "Real interest rate"],
      xChoices: ["Real GDP", "Quantity of money", "Unemployment rate", "Quantity of North Quay pounds"],
      shiftChoices: [
        { id: "ad-left", label: "Shift aggregate demand to the left" },
        { id: "ad-right", label: "Shift aggregate demand to the right" },
        { id: "sras-left", label: "Shift short run aggregate supply to the left" },
        { id: "sras-right", label: "Shift short run aggregate supply to the right" }
      ],
      shift: "ad-left",
      consequences: [
        { id: "a", label: "Real GDP falls, the price level falls, and unemployment rises. The output gap is recessionary." },
        { id: "b", label: "Real GDP falls and the price level rises." },
        { id: "c", label: "The real interest rate falls because saving rose." },
        { id: "d", label: "The short run Phillips curve shifts up." }
      ],
      answer: "a",
      hints: [
        "Weaker consumption is weaker planned spending for the whole economy.",
        "Draw AD/AS. Consumption is part of aggregate demand.",
        "Shift AD left. Real GDP and the price level both fall, and unemployment rises. Do not call this stagflation."
      ],
      key: "Use AD/AS. Shift AD left. Real GDP down, price level down, unemployment up, recessionary gap. Stagflation needs a higher price level."
    },
    {
      id: "adas-freight-ease",
      model: "adas",
      unit: "Unit 3",
      skill: "Show a positive supply shock on AD/AS.",
      title: "Freight costs fall across the islands",
      scenario: "A new deep water route cuts shipping costs for the invented Island Compact. Firms can produce more at each price level. Demand for goods has not shifted. Potential output is unchanged in this short run drill.",
      y: "Price level",
      x: "Real GDP",
      yChoices: ["Price level", "Price of shipping services", "Inflation rate", "Nominal interest rate"],
      xChoices: ["Real GDP", "Quantity of freight", "Unemployment rate", "Quantity of money"],
      shiftChoices: [
        { id: "sras-right", label: "Shift short run aggregate supply to the right" },
        { id: "sras-left", label: "Shift short run aggregate supply to the left" },
        { id: "ad-right", label: "Shift aggregate demand to the right" },
        { id: "ad-left", label: "Shift aggregate demand to the left" }
      ],
      shift: "sras-right",
      consequences: [
        { id: "a", label: "Real GDP rises and the price level falls." },
        { id: "b", label: "Real GDP rises and the price level rises." },
        { id: "c", label: "The nominal interest rate rises because money demand rose." },
        { id: "d", label: "The dollar appreciates because foreign incomes rose." }
      ],
      answer: "a",
      hints: [
        "Lower input costs raise what firms will produce at each price level.",
        "Use AD/AS, not a single freight market. Aggregate demand is unchanged in this drill.",
        "Shift SRAS right. Real GDP rises and the price level falls."
      ],
      key: "Use AD/AS. Shift SRAS right. Real GDP up, price level down. A demand boom would raise both."
    },
    {
      id: "mm-bond-purchase",
      model: "mm",
      unit: "Unit 4",
      skill: "Show an open market purchase on the money market and the change in the nominal rate.",
      title: "The central bank buys bonds from banks",
      scenario: "The central bank of the invented Republic of Sera buys government bonds from commercial banks. Bank reserves rise, and the money supply increases. Money demand has not shifted. This classroom graph holds the stock of money on the horizontal axis.",
      y: "Nominal interest rate",
      x: "Quantity of money",
      yChoices: ["Nominal interest rate", "Real interest rate", "Price level", "Inflation rate"],
      xChoices: ["Quantity of money", "Quantity of loanable funds", "Real GDP", "Quantity of sera crowns"],
      shiftChoices: [
        { id: "ms-right", label: "Shift money supply to the right" },
        { id: "ms-left", label: "Shift money supply to the left" },
        { id: "md-right", label: "Shift money demand to the right" },
        { id: "md-left", label: "Shift money demand to the left" }
      ],
      shift: "ms-right",
      consequences: [
        { id: "a", label: "The nominal interest rate falls. Interest sensitive spending tends to rise." },
        { id: "b", label: "The real interest rate rises because the government borrowed more." },
        { id: "c", label: "The price level is the vertical axis, so the price level falls." },
        { id: "d", label: "Unemployment rises along a Phillips curve." }
      ],
      answer: "a",
      hints: [
        "The central bank changed the stock of money, not the flow of saving.",
        "Use the money market. Money supply is vertical. Money demand slopes down. The vertical axis is the nominal interest rate.",
        "Shift MS right. The nominal interest rate falls. Do not put the real interest rate on this graph."
      ],
      key: "Use the money market. Nominal interest rate vertical, quantity of money horizontal. Shift MS right. Nominal rate falls. Loanable funds is the real rate graph, and this shock did not start there."
    },
    {
      id: "mm-price-level-up",
      model: "mm",
      unit: "Unit 4",
      skill: "Show how a higher price level shifts money demand.",
      title: "The same shopping basket costs more cash",
      scenario: "In the invented city league of East Docks, the price level rises. Households need more money to buy the same real goods. The central bank has not changed the money supply. Income in real terms is held fixed for this drill.",
      y: "Nominal interest rate",
      x: "Quantity of money",
      yChoices: ["Nominal interest rate", "Price level", "Real interest rate", "Inflation rate"],
      xChoices: ["Quantity of money", "Real GDP", "Quantity of loanable funds", "Unemployment rate"],
      shiftChoices: [
        { id: "md-right", label: "Shift money demand to the right" },
        { id: "md-left", label: "Shift money demand to the left" },
        { id: "ms-right", label: "Shift money supply to the right" },
        { id: "ms-left", label: "Shift money supply to the left" }
      ],
      shift: "md-right",
      consequences: [
        { id: "a", label: "The nominal interest rate rises. The quantity of money stays at the amount the central bank set." },
        { id: "b", label: "The money supply shifts right and the nominal rate falls." },
        { id: "c", label: "The real interest rate is read off this graph and it falls." },
        { id: "d", label: "Aggregate demand shifts right on this same graph." }
      ],
      answer: "a",
      hints: [
        "People want more money balances when prices are higher.",
        "Stay on the money market. The central bank did not move money supply.",
        "Shift MD right. With a vertical MS, the quantity of money is unchanged and the nominal interest rate rises."
      ],
      key: "Use the money market. Shift MD right. Nominal interest rate rises. Quantity of money stays at the vertical MS. This graph does not show the price level on an axis."
    },
    {
      id: "mm-bond-sale",
      model: "mm",
      unit: "Unit 4",
      skill: "Show an open market sale and the rise in the nominal rate.",
      title: "The central bank sells bonds to banks",
      scenario: "The monetary authority of the invented Duchy of Pell sells bonds to banks. Reserves fall and the money supply shrinks. Money demand is unchanged. The drill asks only for the money market result.",
      y: "Nominal interest rate",
      x: "Quantity of money",
      yChoices: ["Nominal interest rate", "Real interest rate", "Price level", "Exchange rate"],
      xChoices: ["Quantity of money", "Quantity of loanable funds", "Real GDP", "Quantity of pell marks"],
      shiftChoices: [
        { id: "ms-left", label: "Shift money supply to the left" },
        { id: "ms-right", label: "Shift money supply to the right" },
        { id: "md-left", label: "Shift money demand to the left" },
        { id: "md-right", label: "Shift money demand to the right" }
      ],
      shift: "ms-left",
      consequences: [
        { id: "a", label: "The nominal interest rate rises. Interest sensitive spending tends to fall." },
        { id: "b", label: "The nominal interest rate falls." },
        { id: "c", label: "Private saving shifts the supply of loanable funds to the right." },
        { id: "d", label: "The short run Phillips curve shifts down." }
      ],
      answer: "a",
      hints: [
        "A bond sale by the central bank takes reserves out of banks.",
        "Use the money market, with the nominal interest rate on the vertical axis.",
        "Shift MS left. The nominal interest rate rises."
      ],
      key: "Use the money market. Shift MS left. Nominal rate rises. This is the opposite of an open market purchase."
    },
    {
      id: "mm-income-up",
      model: "mm",
      unit: "Unit 4",
      skill: "Show how higher income shifts money demand.",
      title: "Pay packets rise and people hold more cash",
      scenario: "Real income rises in the invented Harbour Union. Households carry larger money balances for everyday purchases. The central bank leaves the money supply unchanged. Prices are held fixed in this drill.",
      y: "Nominal interest rate",
      x: "Quantity of money",
      yChoices: ["Nominal interest rate", "Real interest rate", "Price level", "Inflation rate"],
      xChoices: ["Quantity of money", "Real GDP", "Quantity of loanable funds", "Unemployment rate"],
      shiftChoices: [
        { id: "md-right", label: "Shift money demand to the right" },
        { id: "md-left", label: "Shift money demand to the left" },
        { id: "ms-left", label: "Shift money supply to the left" },
        { id: "ms-right", label: "Shift money supply to the right" }
      ],
      shift: "md-right",
      consequences: [
        { id: "a", label: "The nominal interest rate rises." },
        { id: "b", label: "The nominal interest rate falls because people are richer." },
        { id: "c", label: "The real interest rate is the vertical axis on this graph." },
        { id: "d", label: "Long run aggregate supply shifts right on this graph." }
      ],
      answer: "a",
      hints: [
        "Higher income raises the demand for money at each nominal interest rate.",
        "Use the money market. Money supply did not change.",
        "Shift MD right. The nominal interest rate rises."
      ],
      key: "Use the money market. Shift MD right. Nominal rate rises. Real GDP is not an axis on this graph."
    },
    {
      id: "lf-deficit-up",
      model: "lf",
      unit: "Unit 5",
      skill: "Show crowding out on the loanable funds graph.",
      title: "A larger deficit raises public borrowing",
      scenario: "The treasury of the invented Commonwealth of Alder runs a larger deficit and borrows more. Private saving has not changed. The drill uses the closed economy loanable funds graph. Classroom figures put the extra borrowing at 25 billion alder pounds. That number is invented.",
      y: "Real interest rate",
      x: "Quantity of loanable funds",
      yChoices: ["Real interest rate", "Nominal interest rate", "Price level", "Inflation rate"],
      xChoices: ["Quantity of loanable funds", "Quantity of money", "Real GDP", "Quantity of alder pounds"],
      shiftChoices: [
        { id: "dlf-right", label: "Shift demand for loanable funds to the right" },
        { id: "dlf-left", label: "Shift demand for loanable funds to the left" },
        { id: "slf-right", label: "Shift supply of loanable funds to the right" },
        { id: "slf-left", label: "Shift supply of loanable funds to the left" }
      ],
      shift: "dlf-right",
      consequences: [
        { id: "a", label: "The real interest rate rises and private investment falls. That is crowding out." },
        { id: "b", label: "The nominal interest rate falls because the money supply rose." },
        { id: "c", label: "The real interest rate falls and private investment rises." },
        { id: "d", label: "The currency depreciates on this same graph." }
      ],
      answer: "a",
      hints: [
        "Government borrowing is demand for funds, not a change in the money stock.",
        "Use loanable funds. The vertical axis is the real interest rate. Demand slopes down and supply slopes up.",
        "Shift DLF right. The real rate rises and private investment is crowded out."
      ],
      key: "Use loanable funds. Real interest rate vertical, quantity of loanable funds horizontal. Shift DLF right. Real rate up, private investment down. The money market would use the nominal rate."
    },
    {
      id: "lf-saving-up",
      model: "lf",
      unit: "Unit 4",
      skill: "Show higher private saving on the loanable funds graph.",
      title: "Households save a larger share of income",
      scenario: "Households in the invented Province of Mere raise their saving rate. More funds are offered at each real interest rate. Government borrowing is unchanged. Firms still borrow to invest.",
      y: "Real interest rate",
      x: "Quantity of loanable funds",
      yChoices: ["Real interest rate", "Nominal interest rate", "Price level", "Inflation rate"],
      xChoices: ["Quantity of loanable funds", "Quantity of money", "Real GDP", "Unemployment rate"],
      shiftChoices: [
        { id: "slf-right", label: "Shift supply of loanable funds to the right" },
        { id: "slf-left", label: "Shift supply of loanable funds to the left" },
        { id: "dlf-right", label: "Shift demand for loanable funds to the right" },
        { id: "dlf-left", label: "Shift demand for loanable funds to the left" }
      ],
      shift: "slf-right",
      consequences: [
        { id: "a", label: "The real interest rate falls and the quantity of funds rises. Private investment tends to rise." },
        { id: "b", label: "The real interest rate rises and investment falls." },
        { id: "c", label: "The nominal interest rate is read off this graph and it rises." },
        { id: "d", label: "Money supply shifts left." }
      ],
      answer: "a",
      hints: [
        "Saving is the source of loanable funds.",
        "Use the loanable funds market, not the money market.",
        "Shift SLF right. The real interest rate falls."
      ],
      key: "Use loanable funds. Shift SLF right. Real rate down, quantity of funds up, investment tends to rise."
    },
    {
      id: "lf-investment-demand",
      model: "lf",
      unit: "Unit 4",
      skill: "Show stronger business borrowing on the loanable funds graph.",
      title: "Firms expect higher returns on new plant",
      scenario: "Manufacturers in the invented Ridge States expect stronger demand for their goods next year. They want to borrow more at each real interest rate to build plant. Household saving is unchanged.",
      y: "Real interest rate",
      x: "Quantity of loanable funds",
      yChoices: ["Real interest rate", "Nominal interest rate", "Price level", "Inflation rate"],
      xChoices: ["Quantity of loanable funds", "Quantity of money", "Real GDP", "Quantity of ridge dollars"],
      shiftChoices: [
        { id: "dlf-right", label: "Shift demand for loanable funds to the right" },
        { id: "dlf-left", label: "Shift demand for loanable funds to the left" },
        { id: "slf-left", label: "Shift supply of loanable funds to the left" },
        { id: "slf-right", label: "Shift supply of loanable funds to the right" }
      ],
      shift: "dlf-right",
      consequences: [
        { id: "a", label: "The real interest rate rises and the quantity of funds rises." },
        { id: "b", label: "The real interest rate falls." },
        { id: "c", label: "The money supply shifts right." },
        { id: "d", label: "The Phillips curve is the correct first graph, and unemployment falls." }
      ],
      answer: "a",
      hints: [
        "Firms that want to invest more are borrowers. Borrowing is demand for funds.",
        "Use loanable funds. Supply of saving has not changed.",
        "Shift DLF right. The real interest rate rises."
      ],
      key: "Use loanable funds. Shift DLF right. Real rate up and quantity of funds up. This is private investment demand, not a government deficit, but the curve shift is the same direction."
    },
    {
      id: "lf-capital-inflow",
      model: "lf",
      unit: "Unit 6",
      skill: "Show a capital inflow as extra supply of loanable funds.",
      title: "Foreign savers place more funds in local banks",
      scenario: "Savers abroad buy more bonds issued in the invented Republic of Lumen. More funds are available to local borrowers at each real interest rate. Domestic private saving and the government deficit are unchanged in this drill.",
      y: "Real interest rate",
      x: "Quantity of loanable funds",
      yChoices: ["Real interest rate", "Nominal interest rate", "Price of the lumen mark", "Inflation rate"],
      xChoices: ["Quantity of loanable funds", "Quantity of lumen marks", "Quantity of money", "Real GDP"],
      shiftChoices: [
        { id: "slf-right", label: "Shift supply of loanable funds to the right" },
        { id: "slf-left", label: "Shift supply of loanable funds to the left" },
        { id: "dlf-left", label: "Shift demand for loanable funds to the left" },
        { id: "dlf-right", label: "Shift demand for loanable funds to the right" }
      ],
      shift: "slf-right",
      consequences: [
        { id: "a", label: "The real interest rate falls. More funds are available to borrowers." },
        { id: "b", label: "The real interest rate rises because foreigners bought bonds." },
        { id: "c", label: "This graph already shows the exchange rate, and the mark depreciates." },
        { id: "d", label: "Money demand shifts left." }
      ],
      answer: "a",
      hints: [
        "A capital inflow adds to the pool of funds that can be borrowed.",
        "The first graph for the real interest rate is loanable funds. The currency graph is a second step, not this question.",
        "Shift SLF right. The real interest rate falls."
      ],
      key: "Use loanable funds. Shift SLF right. Real rate falls. A foreign exchange graph would be a separate drawing if the question asked for the currency."
    },
    {
      id: "pc-demand-boom",
      model: "pc",
      unit: "Unit 5",
      skill: "Show a demand boom as a movement along the short run Phillips curve.",
      title: "A spending boom tightens the labour market",
      scenario: "Aggregate demand rises in the invented Lakes Confederation. Firms hire, unemployment falls below the starting rate, and inflation rises. Expected inflation has not yet changed. The natural rate is unchanged.",
      y: "Inflation rate",
      x: "Unemployment rate",
      yChoices: ["Inflation rate", "Price level", "Nominal interest rate", "Real GDP"],
      xChoices: ["Unemployment rate", "Real GDP", "Quantity of money", "Quantity of lake dollars"],
      shiftChoices: [
        { id: "along-left", label: "Move left along the short run Phillips curve" },
        { id: "along-right", label: "Move right along the short run Phillips curve" },
        { id: "srpc-up", label: "Shift the short run Phillips curve up" },
        { id: "srpc-down", label: "Shift the short run Phillips curve down" }
      ],
      shift: "along-left",
      consequences: [
        { id: "a", label: "Unemployment falls and inflation rises. The economy moves along the short run curve." },
        { id: "b", label: "Unemployment and inflation both rise." },
        { id: "c", label: "The long run Phillips curve shifts left." },
        { id: "d", label: "The real interest rate is the vertical axis, and it falls." }
      ],
      answer: "a",
      hints: [
        "The question is about unemployment and inflation together, after a demand increase.",
        "Use the Phillips curve. Inflation is vertical. Unemployment is horizontal. Expected inflation is still fixed, so the short run curve does not shift.",
        "Move left along SRPC. Unemployment down, inflation up."
      ],
      key: "Use the Phillips curve. Inflation vertical, unemployment horizontal. Move left along SRPC. Do not shift the curve while expected inflation is unchanged."
    },
    {
      id: "pc-oil-shock",
      model: "pc",
      unit: "Unit 5",
      skill: "Show an adverse supply shock as a shift of the short run Phillips curve.",
      title: "Imported fuel costs jump",
      scenario: "The invented nation of Westbarrow imports most of its fuel. World fuel prices jump. Firms raise prices and cut hiring. Unemployment and inflation both rise. Expected inflation is now higher.",
      y: "Inflation rate",
      x: "Unemployment rate",
      yChoices: ["Inflation rate", "Price level", "Price of fuel", "Nominal interest rate"],
      xChoices: ["Unemployment rate", "Real GDP", "Quantity of fuel", "Quantity of money"],
      shiftChoices: [
        { id: "srpc-up", label: "Shift the short run Phillips curve up" },
        { id: "srpc-down", label: "Shift the short run Phillips curve down" },
        { id: "along-left", label: "Move left along the short run Phillips curve" },
        { id: "along-right", label: "Move right along the short run Phillips curve" }
      ],
      shift: "srpc-up",
      consequences: [
        { id: "a", label: "Inflation and unemployment can both be higher. The short run curve sits above the old one." },
        { id: "b", label: "Unemployment falls and inflation rises along an unshifted curve." },
        { id: "c", label: "The money market is the correct graph, and the nominal rate falls." },
        { id: "d", label: "Real GDP is the horizontal axis, and the price level falls." }
      ],
      answer: "a",
      hints: [
        "A supply shock can raise inflation and unemployment together. That is not a movement along a fixed short run curve.",
        "Use the Phillips curve. A supply shock or higher expected inflation shifts SRPC.",
        "Shift SRPC up. Both inflation and unemployment can rise."
      ],
      key: "Use the Phillips curve. Shift SRPC up. A demand boom would move along the curve, with unemployment down and inflation up."
    },
    {
      id: "pc-expectations-up",
      model: "pc",
      unit: "Unit 5",
      skill: "Show higher expected inflation as an upward shift of the short run Phillips curve.",
      title: "Wage bargains build in faster inflation",
      scenario: "Workers and firms in the invented Union of Calder now expect inflation of 5 percent, up from 2 percent. New contracts lock in that expectation. The natural rate of unemployment is unchanged. The long run Phillips curve stays vertical at that natural rate.",
      y: "Inflation rate",
      x: "Unemployment rate",
      yChoices: ["Inflation rate", "Price level", "Expected wage in pounds", "Nominal interest rate"],
      xChoices: ["Unemployment rate", "Real GDP", "Quantity of money", "Quantity of calder pounds"],
      shiftChoices: [
        { id: "srpc-up", label: "Shift the short run Phillips curve up" },
        { id: "srpc-down", label: "Shift the short run Phillips curve down" },
        { id: "lrpc-left", label: "Shift the long run Phillips curve to the left" },
        { id: "along-left", label: "Move left along the short run Phillips curve" }
      ],
      shift: "srpc-up",
      consequences: [
        { id: "a", label: "At the natural rate, inflation is higher. There is no lasting drop in unemployment." },
        { id: "b", label: "Unemployment stays lower forever at the old inflation rate." },
        { id: "c", label: "The long run curve becomes downward sloping." },
        { id: "d", label: "The real interest rate falls on this graph." }
      ],
      answer: "a",
      hints: [
        "Expected inflation is the usual shifter of the short run Phillips curve.",
        "Keep LRPC vertical at the natural rate. Only SRPC moves in this drill.",
        "Shift SRPC up. At the natural rate, inflation equals the new expected inflation."
      ],
      key: "Use the Phillips curve. Shift SRPC up. LRPC stays at the natural rate. Higher expected inflation does not buy a permanently lower unemployment rate."
    },
    {
      id: "pc-recession",
      model: "pc",
      unit: "Unit 5",
      skill: "Show a demand slump as a movement along the short run Phillips curve.",
      title: "A spending slump raises unemployment",
      scenario: "Aggregate demand falls in the invented Grain Coast. Firms lay off workers. Unemployment rises and inflation slows. Expected inflation has not yet adjusted. The natural rate is unchanged.",
      y: "Inflation rate",
      x: "Unemployment rate",
      yChoices: ["Inflation rate", "Price level", "Real interest rate", "Nominal interest rate"],
      xChoices: ["Unemployment rate", "Real GDP", "Quantity of grain", "Quantity of money"],
      shiftChoices: [
        { id: "along-right", label: "Move right along the short run Phillips curve" },
        { id: "along-left", label: "Move left along the short run Phillips curve" },
        { id: "srpc-up", label: "Shift the short run Phillips curve up" },
        { id: "srpc-down", label: "Shift the short run Phillips curve down" }
      ],
      shift: "along-right",
      consequences: [
        { id: "a", label: "Unemployment rises and inflation falls along the short run curve." },
        { id: "b", label: "Unemployment and inflation both rise." },
        { id: "c", label: "The long run Phillips curve shifts right." },
        { id: "d", label: "The currency graph is required first, and the currency appreciates." }
      ],
      answer: "a",
      hints: [
        "A demand slump changes unemployment and inflation in opposite directions in the short run.",
        "Use the Phillips curve. Expected inflation is still fixed, so stay on the same SRPC.",
        "Move right along SRPC. Unemployment up, inflation down."
      ],
      key: "Use the Phillips curve. Move right along SRPC. A supply shock would shift the curve instead."
    },
    {
      id: "fx-us-rates-up",
      model: "fx",
      unit: "Unit 6",
      skill: "Show higher domestic real rates as higher demand for the currency.",
      title: "United States real rates rise relative to Britain",
      scenario: "In this classroom drill, real interest rates in the United States rise relative to Britain. British savers want more US assets, so they need dollars. Draw the market for dollars. The invented starting rate on the graph is 0.80 pounds per dollar. That rate is not a live quote.",
      y: "Pounds per dollar",
      x: "Quantity of dollars",
      yChoices: ["Pounds per dollar", "Dollars per pound", "Nominal interest rate", "Real interest rate"],
      xChoices: ["Quantity of dollars", "Quantity of pounds", "Quantity of money", "Real GDP"],
      shiftChoices: [
        { id: "d-right", label: "Shift demand for dollars to the right" },
        { id: "d-left", label: "Shift demand for dollars to the left" },
        { id: "s-right", label: "Shift supply of dollars to the right" },
        { id: "s-left", label: "Shift supply of dollars to the left" }
      ],
      shift: "d-right",
      consequences: [
        { id: "a", label: "The dollar appreciates. US net exports tend to fall." },
        { id: "b", label: "The dollar depreciates and US net exports rise." },
        { id: "c", label: "The vertical axis should be the real interest rate, and that rate falls." },
        { id: "d", label: "Supply of dollars shifts right because Americans buy more imports." }
      ],
      answer: "a",
      hints: [
        "Foreign savers who want US assets must first buy dollars.",
        "Draw the market for dollars. Vertical axis: pounds per dollar. Horizontal axis: quantity of dollars.",
        "Shift demand for dollars right. The dollar appreciates, and net exports tend to fall."
      ],
      key: "Use the foreign exchange market for dollars. Pounds per dollar vertical, quantity of dollars horizontal. Shift demand right. Dollar appreciates. Net exports fall. The 0.80 figure is invented."
    },
    {
      id: "fx-foreign-income",
      model: "fx",
      unit: "Unit 6",
      skill: "Show higher foreign income as higher demand for the dollar.",
      title: "British incomes rise and US goods look more affordable",
      scenario: "British household income rises in this classroom drill. British buyers purchase more US goods and need more dollars. Draw the market for dollars against the pound. US income is unchanged.",
      y: "Pounds per dollar",
      x: "Quantity of dollars",
      yChoices: ["Pounds per dollar", "Dollars per pound", "Price level", "Real interest rate"],
      xChoices: ["Quantity of dollars", "Quantity of pounds", "Real GDP", "Quantity of money"],
      shiftChoices: [
        { id: "d-right", label: "Shift demand for dollars to the right" },
        { id: "s-right", label: "Shift supply of dollars to the right" },
        { id: "d-left", label: "Shift demand for dollars to the left" },
        { id: "s-left", label: "Shift supply of dollars to the left" }
      ],
      shift: "d-right",
      consequences: [
        { id: "a", label: "The dollar appreciates against the pound." },
        { id: "b", label: "The dollar depreciates because Americans import more." },
        { id: "c", label: "Supply of dollars rises because US incomes rose." },
        { id: "d", label: "The money market sets this exchange rate, and the nominal rate falls." }
      ],
      answer: "a",
      hints: [
        "Foreign buyers of US goods demand dollars.",
        "Stay on the market for dollars. US income did not rise, so Americans are not supplying more dollars for imports.",
        "Shift demand for dollars right. The dollar appreciates."
      ],
      key: "Use the foreign exchange market for dollars. Shift demand right. Dollar appreciates. A rise in US income would shift supply of dollars instead."
    },
    {
      id: "fx-us-income",
      model: "fx",
      unit: "Unit 6",
      skill: "Show higher US income as higher supply of dollars.",
      title: "US incomes rise and households buy more imports",
      scenario: "US household income rises in this classroom drill. Americans buy more British goods, so they supply more dollars to obtain pounds. British income is unchanged. Draw the market for dollars.",
      y: "Pounds per dollar",
      x: "Quantity of dollars",
      yChoices: ["Pounds per dollar", "Dollars per pound", "Nominal interest rate", "Price level"],
      xChoices: ["Quantity of dollars", "Quantity of pounds", "Real GDP", "Quantity of money"],
      shiftChoices: [
        { id: "s-right", label: "Shift supply of dollars to the right" },
        { id: "d-right", label: "Shift demand for dollars to the right" },
        { id: "s-left", label: "Shift supply of dollars to the left" },
        { id: "d-left", label: "Shift demand for dollars to the left" }
      ],
      shift: "s-right",
      consequences: [
        { id: "a", label: "The dollar depreciates against the pound." },
        { id: "b", label: "The dollar appreciates because foreigners demand more dollars." },
        { id: "c", label: "Demand for dollars rises because US incomes rose." },
        { id: "d", label: "The loanable funds graph already shows this exchange rate." }
      ],
      answer: "a",
      hints: [
        "Americans who buy imports supply dollars to the foreign exchange market.",
        "Draw the market for dollars. British income did not rise, so demand for dollars from British buyers is unchanged.",
        "Shift supply of dollars right. The dollar depreciates."
      ],
      key: "Use the foreign exchange market for dollars. Shift supply right. Dollar depreciates. Higher foreign income would raise demand for dollars instead."
    },
    {
      id: "fx-taste-shift",
      model: "fx",
      unit: "Unit 6",
      skill: "Show a taste shift toward US goods as higher demand for dollars.",
      title: "Foreign buyers switch toward US machinery",
      scenario: "Buyers in Britain and elsewhere shift toward US machinery in this classroom drill. They need more dollars to pay US sellers. US tastes for imports are unchanged. Draw the market for dollars.",
      y: "Pounds per dollar",
      x: "Quantity of dollars",
      yChoices: ["Pounds per dollar", "Dollars per pound", "Price of machinery", "Real interest rate"],
      xChoices: ["Quantity of dollars", "Quantity of machinery", "Quantity of pounds", "Real GDP"],
      shiftChoices: [
        { id: "d-right", label: "Shift demand for dollars to the right" },
        { id: "s-right", label: "Shift supply of dollars to the right" },
        { id: "d-left", label: "Shift demand for dollars to the left" },
        { id: "s-left", label: "Shift supply of dollars to the left" }
      ],
      shift: "d-right",
      consequences: [
        { id: "a", label: "The dollar appreciates. US exports become dearer to foreign buyers." },
        { id: "b", label: "The dollar depreciates." },
        { id: "c", label: "The horizontal axis is the quantity of machinery." },
        { id: "d", label: "Supply of dollars rises because Americans buy more foreign machines." }
      ],
      answer: "a",
      hints: [
        "A taste shift toward US goods raises foreign demand for dollars.",
        "The graph is the market for dollars, not the market for machines.",
        "Shift demand for dollars right. The dollar appreciates."
      ],
      key: "Use the foreign exchange market for dollars. Shift demand right. Dollar appreciates. Do not label the axes as price and quantity of machinery."
    }
  ];

  var AXIS_BANK = {
    y: [
      "Price level",
      "Nominal interest rate",
      "Real interest rate",
      "Inflation rate",
      "Pounds per dollar",
      "Dollars per pound",
      "Price of one good"
    ],
    x: [
      "Real GDP",
      "Quantity of money",
      "Quantity of loanable funds",
      "Unemployment rate",
      "Quantity of dollars",
      "Quantity of pounds",
      "Quantity of one good"
    ]
  };

  function $(id) {
    return document.getElementById(id);
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function isoFromUTC(date) {
    return date.getUTCFullYear() + "-" + pad(date.getUTCMonth() + 1) + "-" + pad(date.getUTCDate());
  }

  function todayISO() {
    return isoFromUTC(new Date());
  }

  function parseISO(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return null;
    var parts = iso.split("-");
    var date = new Date(Date.UTC(+parts[0], +parts[1] - 1, +parts[2]));
    if (isoFromUTC(date) !== iso) return null;
    return date;
  }

  function addDays(iso, delta) {
    var date = parseISO(iso);
    date.setUTCDate(date.getUTCDate() + delta);
    return isoFromUTC(date);
  }

  function dayNumber(iso) {
    return Math.floor(parseISO(iso).getTime() / 86400000);
  }

  function formatLong(iso) {
    var date = parseISO(iso);
    return date.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    });
  }

  function scenarioFor(iso) {
    var day = dayNumber(iso);
    var model = MODEL_ORDER[((day % 5) + 5) % 5];
    var pool = SCENARIOS.filter(function (item) {
      return item.model === model;
    });
    var index = Math.floor(day / 5) % pool.length;
    if (index < 0) index += pool.length;
    return pool[index];
  }

  function modelName(id) {
    var i;
    for (i = 0; i < MODELS.length; i++) {
      if (MODELS[i].id === id) return MODELS[i].name;
    }
    return id;
  }

  function readStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return { attempts: {} };
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object" || !data.attempts) return { attempts: {} };
      return data;
    } catch (err) {
      return { attempts: {} };
    }
  }

  function writeStore(data) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (err) {}
  }

  function topicScores(store) {
    var scores = {};
    var i;
    for (i = 0; i < MODEL_ORDER.length; i++) {
      scores[MODEL_ORDER[i]] = { earned: 0, possible: 0, days: 0 };
    }
    Object.keys(store.attempts).forEach(function (iso) {
      var attempt = store.attempts[iso];
      if (!attempt || !attempt.model) return;
      if (!scores[attempt.model]) return;
      scores[attempt.model].earned += attempt.score || 0;
      scores[attempt.model].possible += attempt.max || 4;
      scores[attempt.model].days += 1;
    });
    return scores;
  }

  function currentISO() {
    var params = new URLSearchParams(window.location.search);
    var asked = params.get("date");
    if (parseISO(asked)) return asked;
    return todayISO();
  }

  function shareURL(iso) {
    return window.location.origin + window.location.pathname + "?date=" + encodeURIComponent(iso);
  }

  var state = {
    iso: currentISO(),
    scenario: null,
    hintLevel: 0,
    model: "",
    y: "",
    x: "",
    shift: "",
    consequence: "",
    submitted: false
  };

  function optionList(values, selected, placeholder) {
    var html = '<option value="">' + placeholder + "</option>";
    var i;
    for (i = 0; i < values.length; i++) {
      var value = typeof values[i] === "string" ? values[i] : values[i].id;
      var label = typeof values[i] === "string" ? values[i] : values[i].label;
      html += '<option value="' + escapeAttr(value) + '"' + (selected === value ? " selected" : "") + ">" + escapeHtml(label) + "</option>";
    }
    return html;
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(text) {
    return escapeHtml(text);
  }

  function unique(list) {
    var out = [];
    var i;
    for (i = 0; i < list.length; i++) {
      if (out.indexOf(list[i]) === -1) out.push(list[i]);
    }
    return out;
  }

  function drawGraph(model, yLabel, xLabel, shiftId, labelled) {
    var yText = labelled && yLabel ? yLabel : "Vertical axis";
    var xText = labelled && xLabel ? xLabel : "Horizontal axis";
    var svg = [];
    svg.push('<svg viewBox="0 0 640 440" width="640" height="440" role="img" aria-labelledby="exam-svg-title exam-svg-desc" font-family="Segoe UI, system-ui, sans-serif">');
    svg.push('<title id="exam-svg-title">Classroom graph for this exam</title>');
    svg.push('<desc id="exam-svg-desc">A teaching sketch. Vertical axis: ' + escapeHtml(yText) + ". Horizontal axis: " + escapeHtml(xText) + ".</desc>");
    svg.push('<rect x="0" y="0" width="640" height="440" fill="#ffffff"></rect>');
    svg.push('<line x1="92" y1="368" x2="620" y2="368" stroke="#1a2332" stroke-width="1.5"></line>');
    svg.push('<line x1="92" y1="36" x2="92" y2="368" stroke="#1a2332" stroke-width="1.5"></line>');
    svg.push('<text x="22" y="202" fill="#1a2332" font-size="14" text-anchor="middle" transform="rotate(-90 22 202)">' + escapeHtml(yText) + "</text>");
    svg.push('<text x="356" y="418" fill="#1a2332" font-size="15" text-anchor="middle">' + escapeHtml(xText) + "</text>");

    if (!model) {
      svg.push('<text x="356" y="200" fill="#4a5568" font-size="16" text-anchor="middle">Choose a model to draw the graph</text>');
      svg.push("</svg>");
      return svg.join("");
    }

    function ghost(x1, y1, x2, y2) {
      svg.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#b7aea0" stroke-width="2" stroke-dasharray="5 4"></line>');
    }
    function curve(x1, y1, x2, y2, color, width) {
      svg.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + color + '" stroke-width="' + (width || 3) + '" stroke-linecap="round"></line>');
    }
    function name(x, y, text, color) {
      svg.push('<text x="' + x + '" y="' + y + '" fill="' + color + '" font-size="16" font-weight="700" stroke="#ffffff" stroke-width="4" paint-order="stroke">' + text + "</text>");
    }

    if (model === "adas") {
      var ad = 0;
      var sras = 0;
      if (shiftId === "ad-right") ad = 36;
      if (shiftId === "ad-left") ad = -36;
      if (shiftId === "sras-right") sras = 36;
      if (shiftId === "sras-left") sras = -36;
      if (ad !== 0) ghost(120, 70, 560, 340);
      if (sras !== 0) ghost(120, 340, 560, 70);
      curve(120 + ad, 70, 560 + ad, 340, "#1e5252");
      curve(120 + sras, 340, 560 + sras, 70, "#8b5a2b");
      curve(356, 50, 356, 368, "#1a2332", 2.5);
      name(150 + ad, 100, "AD", "#1e5252");
      name(500 + sras, 100, "SRAS", "#8b5a2b");
      name(366, 62, "LRAS", "#1a2332");
    } else if (model === "mm") {
      var ms = 0;
      var md = 0;
      if (shiftId === "ms-right") ms = 50;
      if (shiftId === "ms-left") ms = -50;
      if (shiftId === "md-right") md = 40;
      if (shiftId === "md-left") md = -40;
      if (ms !== 0) ghost(356, 50, 356, 368);
      if (md !== 0) ghost(120, 70, 560, 340);
      curve(356 + ms, 50, 356 + ms, 368, "#1a2332", 2.5);
      curve(120 + md, 70, 560 + md, 340, "#1e5252");
      name(368 + ms, 70, "MS", "#1a2332");
      name(150 + md, 110, "MD", "#1e5252");
    } else if (model === "lf") {
      var dlf = 0;
      var slf = 0;
      if (shiftId === "dlf-right") dlf = 40;
      if (shiftId === "dlf-left") dlf = -40;
      if (shiftId === "slf-right") slf = 40;
      if (shiftId === "slf-left") slf = -40;
      if (dlf !== 0) ghost(120, 80, 540, 350);
      if (slf !== 0) ghost(150, 350, 590, 80);
      curve(120 + dlf, 80, 540 + dlf, 350, "#1e5252");
      curve(150 + slf, 350, 590 + slf, 80, "#8b5a2b");
      name(150 + dlf, 120, "DLF", "#1e5252");
      name(500 + slf, 130, "SLF", "#8b5a2b");
    } else if (model === "pc") {
      var along = 0;
      var srpc = 0;
      var lrpc = 0;
      if (shiftId === "along-left") along = -40;
      if (shiftId === "along-right") along = 40;
      if (shiftId === "srpc-up") srpc = -36;
      if (shiftId === "srpc-down") srpc = 36;
      if (shiftId === "lrpc-left") lrpc = -40;
      if (shiftId === "lrpc-right") lrpc = 40;
      if (srpc !== 0) ghost(140, 90, 560, 330);
      if (lrpc !== 0) ghost(356, 50, 356, 368);
      curve(140, 90 + srpc, 560, 330 + srpc, "#1e5252");
      curve(356 + lrpc, 50, 356 + lrpc, 368, "#1a2332", 2.5);
      name(170, 110 + srpc, "SRPC", "#1e5252");
      name(366 + lrpc, 62, "LRPC", "#1a2332");
      if (along !== 0) {
        svg.push('<circle cx="' + (356 + along) + '" cy="' + (210 + (along > 0 ? 24 : -24)) + '" r="6" fill="#2a6f6f" stroke="#ffffff" stroke-width="1.5"></circle>');
      }
    } else if (model === "fx") {
      var dem = 0;
      var sup = 0;
      if (shiftId === "d-right") dem = 40;
      if (shiftId === "d-left") dem = -40;
      if (shiftId === "s-right") sup = 40;
      if (shiftId === "s-left") sup = -40;
      if (dem !== 0) ghost(120, 80, 540, 350);
      if (sup !== 0) ghost(150, 350, 590, 80);
      curve(120 + dem, 80, 540 + dem, 350, "#1e5252");
      curve(150 + sup, 350, 590 + sup, 80, "#8b5a2b");
      name(150 + dem, 120, "D", "#1e5252");
      name(510 + sup, 130, "S", "#8b5a2b");
    }

    svg.push("</svg>");
    return svg.join("");
  }

  function renderGraph() {
    var frame = $("exam-graph");
    var labelled = Boolean(state.y || state.x);
    frame.innerHTML = drawGraph(state.model, state.y, state.x, state.shift, labelled);
  }

  function setHint() {
    var box = $("exam-hint");
    var scenario = state.scenario;
    if (state.hintLevel <= 0) {
      box.hidden = true;
      box.textContent = "";
      return;
    }
    box.hidden = false;
    box.textContent = "Hint " + state.hintLevel + " of 3. " + scenario.hints[state.hintLevel - 1];
  }

  function fillForm() {
    var scenario = state.scenario;
    $("exam-date-label").textContent = formatLong(state.iso) + " (UTC)";
    $("exam-title").textContent = scenario.title;
    $("exam-scenario").textContent = scenario.scenario;
    $("exam-unit").textContent = scenario.unit + ". " + scenario.skill;
    $("exam-model").innerHTML = optionList(MODELS.map(function (item) {
      return { id: item.id, label: item.name };
    }), state.model, "Choose the model");
    $("exam-y").innerHTML = optionList(unique(scenario.yChoices.concat(AXIS_BANK.y)), state.y, "Label the vertical axis");
    $("exam-x").innerHTML = optionList(unique(scenario.xChoices.concat(AXIS_BANK.x)), state.x, "Label the horizontal axis");
    $("exam-shift").innerHTML = optionList(scenario.shiftChoices, state.shift, "Choose the graph action");
    var cons = $("exam-consequences");
    cons.innerHTML = "";
    scenario.consequences.forEach(function (item) {
      var id = "exam-c-" + item.id;
      var wrap = document.createElement("label");
      wrap.className = "exam-choice";
      wrap.innerHTML = '<input type="radio" name="exam-consequence" value="' + escapeAttr(item.id) + '"' + (state.consequence === item.id ? " checked" : "") + "> <span>" + escapeHtml(item.label) + "</span>";
      cons.appendChild(wrap);
    });
    $("exam-share-url").value = shareURL(state.iso);
    $("exam-date-input").value = state.iso;
    renderGraph();
    setHint();
  }

  function scoreAttempt() {
    var scenario = state.scenario;
    var parts = {
      model: state.model === scenario.model,
      axes: state.y === scenario.y && state.x === scenario.x,
      shift: state.shift === scenario.shift,
      consequence: state.consequence === scenario.answer
    };
    var score = (parts.model ? 1 : 0) + (parts.axes ? 1 : 0) + (parts.shift ? 1 : 0) + (parts.consequence ? 1 : 0);
    return { parts: parts, score: score, max: 4 };
  }

  function showResult(result) {
    var scenario = state.scenario;
    var box = $("exam-result");
    var key = $("exam-key");
    box.hidden = false;
    box.classList.add("visible");
    box.innerHTML =
      "<p><strong>Score: " + result.score + " / " + result.max + ".</strong> " +
      (result.parts.model ? "Model correct." : "Model: " + modelName(scenario.model) + ".") + " " +
      (result.parts.axes ? "Axes correct." : "Axes: " + scenario.y + " vertical, " + scenario.x + " horizontal.") + " " +
      (result.parts.shift ? "Graph action correct." : "Graph action: " + shiftLabel(scenario) + ".") + " " +
      (result.parts.consequence ? "Consequence correct." : "Consequence: " + consequenceLabel(scenario)) +
      "</p>";
    key.hidden = false;
    key.innerHTML = "<h3>Answer key</h3><p>" + escapeHtml(scenario.key) + "</p>";
    $("exam-print-key").disabled = false;
  }

  function shiftLabel(scenario) {
    var i;
    for (i = 0; i < scenario.shiftChoices.length; i++) {
      if (scenario.shiftChoices[i].id === scenario.shift) return scenario.shiftChoices[i].label;
    }
    return scenario.shift;
  }

  function consequenceLabel(scenario) {
    var i;
    for (i = 0; i < scenario.consequences.length; i++) {
      if (scenario.consequences[i].id === scenario.answer) return scenario.consequences[i].label;
    }
    return "";
  }

  function saveResult(result) {
    var store = readStore();
    var prev = store.attempts[state.iso];
    if (!prev || result.score >= (prev.score || 0)) {
      store.attempts[state.iso] = {
        scenarioId: state.scenario.id,
        model: state.scenario.model,
        score: result.score,
        max: result.max,
        hints: state.hintLevel,
        title: state.scenario.title,
        answers: {
          model: state.model,
          y: state.y,
          x: state.x,
          shift: state.shift,
          consequence: state.consequence
        }
      };
      writeStore(store);
    }
    renderProgress();
    renderRecap();
  }

  function renderProgress() {
    var store = readStore();
    var scores = topicScores(store);
    var html = "<ul class=\"exam-score-list\">";
    var i;
    for (i = 0; i < MODEL_ORDER.length; i++) {
      var id = MODEL_ORDER[i];
      var row = scores[id];
      var text = row.possible ? row.earned + " / " + row.possible + " across " + row.days + " day" + (row.days === 1 ? "" : "s") : "No scored day yet";
      html += "<li><strong>" + escapeHtml(modelName(id)) + ":</strong> " + text + "</li>";
    }
    html += "</ul>";
    $("exam-topic-score").innerHTML = html;
  }

  function renderRecap() {
    var store = readStore();
    var today = todayISO();
    var html = "<ol class=\"exam-recap-list\">";
    var i;
    for (i = 6; i >= 0; i--) {
      var iso = addDays(today, -i);
      var scenario = scenarioFor(iso);
      var attempt = store.attempts[iso];
      var scoreText = attempt ? attempt.score + " / " + attempt.max : "Not scored";
      html += "<li><a href=\"?date=" + encodeURIComponent(iso) + "\">" + escapeHtml(formatLong(iso)) + "</a>: " +
        escapeHtml(modelName(scenario.model)) + ". " + escapeHtml(scenario.title) + ". " + scoreText + ".</li>";
    }
    html += "</ol>";
    $("exam-recap").innerHTML = html;
  }

  function restoreAttempt() {
    var store = readStore();
    var attempt = store.attempts[state.iso];
    if (!attempt) return;
    state.submitted = true;
    if (attempt.answers) {
      state.model = attempt.answers.model || "";
      state.y = attempt.answers.y || "";
      state.x = attempt.answers.x || "";
      state.shift = attempt.answers.shift || "";
      state.consequence = attempt.answers.consequence || "";
      fillForm();
    }
    if (state.model && state.y && state.x && state.shift && state.consequence) {
      showResult(scoreAttempt());
    } else {
      $("exam-result").hidden = false;
      $("exam-result").classList.add("visible");
      $("exam-result").innerHTML = "<p><strong>Best score on this date: " + attempt.score + " / " + attempt.max + ".</strong> Retake the four steps to replace it if you score higher.</p>";
      $("exam-key").hidden = false;
      $("exam-key").innerHTML = "<h3>Answer key</h3><p>" + escapeHtml(state.scenario.key) + "</p>";
      $("exam-print-key").disabled = false;
    }
  }

  function loadDay(iso) {
    state.iso = iso;
    state.scenario = scenarioFor(iso);
    state.hintLevel = 0;
    state.model = "";
    state.y = "";
    state.x = "";
    state.shift = "";
    state.consequence = "";
    state.submitted = false;
    $("exam-result").hidden = true;
    $("exam-result").classList.remove("visible");
    $("exam-key").hidden = true;
    $("exam-print-key").disabled = true;
    $("exam-hint-btn").disabled = false;
    $("exam-hint-btn").textContent = "Show next hint";
    fillForm();
    restoreAttempt();
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, "", "?date=" + encodeURIComponent(iso));
    }
  }

  function bind() {
    $("exam-model").addEventListener("change", function () {
      state.model = this.value;
      state.shift = "";
      $("exam-shift").value = "";
      renderGraph();
    });
    $("exam-y").addEventListener("change", function () {
      state.y = this.value;
      renderGraph();
    });
    $("exam-x").addEventListener("change", function () {
      state.x = this.value;
      renderGraph();
    });
    $("exam-shift").addEventListener("change", function () {
      state.shift = this.value;
      renderGraph();
    });
    $("exam-consequences").addEventListener("change", function (event) {
      if (event.target && event.target.name === "exam-consequence") {
        state.consequence = event.target.value;
      }
    });
    $("exam-hint-btn").addEventListener("click", function () {
      if (state.hintLevel < 3) state.hintLevel += 1;
      setHint();
      if (state.hintLevel >= 3) {
        $("exam-hint-btn").disabled = true;
        $("exam-hint-btn").textContent = "All hints shown";
      }
    });
    $("exam-submit").addEventListener("click", function () {
      if (!state.model || !state.y || !state.x || !state.shift || !state.consequence) {
        $("exam-result").hidden = false;
        $("exam-result").classList.add("visible");
        $("exam-result").innerHTML = "<p>Choose a model, both axis labels, a graph action, and a consequence before you check the answer.</p>";
        return;
      }
      var result = scoreAttempt();
      state.submitted = true;
      showResult(result);
      saveResult(result);
    });
    $("exam-copy").addEventListener("click", function () {
      var url = shareURL(state.iso);
      var status = $("exam-copy-status");
      function done() {
        status.textContent = "Link copied. Anyone who opens it on this UTC date gets the same challenge.";
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(function () {
          $("exam-share-url").select();
          status.textContent = "Copy the link from the box.";
        });
      } else {
        $("exam-share-url").select();
        status.textContent = "Copy the link from the box.";
      }
    });
    $("exam-date-input").addEventListener("change", function () {
      if (parseISO(this.value)) loadDay(this.value);
    });
    $("exam-print").addEventListener("click", function () {
      document.body.classList.remove("print-with-key");
      window.print();
    });
    $("exam-print-key").addEventListener("click", function () {
      document.body.classList.add("print-with-key");
      window.print();
    });
    window.addEventListener("afterprint", function () {
      document.body.classList.remove("print-with-key");
    });
  }

  $("exam-print-key").disabled = true;
  bind();
  loadDay(state.iso);
  renderProgress();
  renderRecap();
})();
