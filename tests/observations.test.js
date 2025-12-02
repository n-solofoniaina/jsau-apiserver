/* eslint-env jest */

import { ajouterObservation, lireToutes, obtenirParId } from "../routes/index.js";

test("ajout observation", async () => {
      const obs = await ajouterObservation("Froid");
      expect(obs.texte).toBe("Froid");
});

test("lecture liste", async () => {
      const data = await lireToutes();
      expect(Array.isArray(data)).toBe(true);
});

test("lecture par id", async () => {
      const obs = await ajouterObservation("Test");
      const result = await obtenirParId(obs.id);
      expect(result.id).toBe(obs.id);
});







