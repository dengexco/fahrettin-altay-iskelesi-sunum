import type { SlideDef } from "@/components/deck/types";
import * as code from "./code";
import { cover, goals, roadmap } from "./intro";
import { kendall, model1, model2, whatIf } from "./model";
import { boxplots, exponential, interArrivalProps, ksTest, serviceProps, timeline } from "./properties";
import { conclusion, costBenefit, limitations, resultsChart, resultsTable, scenarioDefs, scenariosPed, references, scenariosVeh, thanks, verification } from "./results";
import { experiments, inverseEmpirical, inverseExp, lcg, replications, simLogic } from "./simulation";
import { experiment, handSim, reproduce } from "./live";
import { cleaning, collection, dataSummary, evidence, flowDiagram, realSystem } from "./system";

export const slides: SlideDef[] = [
  // Giriş
  cover,
  goals,
  roadmap,
  // Gerçek sistem ve veri (%20)
  realSystem,
  evidence,
  collection,
  flowDiagram,
  dataSummary,
  cleaning,
  // Veri özellikleri
  interArrivalProps,
  serviceProps,
  boxplots,
  timeline,
  exponential,
  ksTest,
  // Kuyruk modeli (%20)
  kendall,
  model1,
  model2,
  whatIf,
  // Benzetim (%25)
  lcg,
  inverseExp,
  inverseEmpirical,
  simLogic,
  handSim,
  experiments,
  replications,
  reproduce,
  experiment,
  // Kod açıklaması
  code.codeMap,
  code.code1,
  code.code2,
  code.code3,
  code.code4,
  code.code5,
  code.code6,
  code.code7,
  code.code8,
  code.code9,
  code.code10,
  code.code11,
  code.code12,
  // Sonuçlar
  resultsTable,
  resultsChart,
  verification,
  // Senaryolar (%20)
  scenarioDefs,
  scenariosPed,
  scenariosVeh,
  costBenefit,
  // Kapanış
  limitations,
  conclusion,
  references,
  thanks,
];
