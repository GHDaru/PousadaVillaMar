import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cotar, precoDaNoite, regrasDeEstadia } from '../src/precos.js';

test('quarto padrão na média alta, dia de semana = R$ 250', () => {
  assert.equal(precoDaNoite('ubatuba', '2027-01-12'), 250); // terça
});

test('fim de semana na média alta soma 20%', () => {
  assert.equal(precoDaNoite('ubatuba', '2027-01-15'), 300); // sexta
});

test('fatores das unidades (média alta, dia de semana)', () => {
  assert.equal(precoDaNoite('capri', '2027-01-12'), 275);
  assert.equal(precoDaNoite('enseada', '2027-01-12'), 313); // 312,5 arredondado
  assert.equal(precoDaNoite('forte', '2027-01-12'), 300);
  assert.equal(precoDaNoite('calixto', '2027-01-12'), 225);
  assert.equal(precoDaNoite('saofrancisco', '2027-01-12'), 375);
  assert.equal(precoDaNoite('prainha_cama', '2027-01-12'), 100);
  assert.equal(precoDaNoite('prainha', '2027-01-12'), 500);
});

test('alta: +20%, fim de semana +10% sobre isso', () => {
  assert.equal(precoDaNoite('ubatuba', '2026-12-22'), 300); // terça
  assert.equal(precoDaNoite('ubatuba', '2027-01-08'), 330); // sexta
});

test('cama do hostel sem acréscimo de fim de semana', () => {
  assert.equal(precoDaNoite('prainha_cama', '2027-01-15'), 100);
});

test('Carnaval: alta + 15%, sem fim de semana', () => {
  assert.equal(precoDaNoite('ubatuba', '2027-02-06'), 345); // sábado
});

test('casa da frente = soma dos 5 quartos -10% na média alta', () => {
  // (250+312,5+275+250+250) * 0,9 = 1203,75
  assert.equal(precoDaNoite('casa', '2027-01-12'), 1204);
});

test('Réveillon não tem cotação automática', () => {
  const r = cotar('capri', '2026-12-30', '2027-01-03');
  assert.equal(r.ok, false);
});

test('Natal: cotação de 3 noites', () => {
  const r = cotar('ubatuba', '2026-12-21', '2026-12-24');
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.cotacao.total, 900);
});

test('estadia mínima de 2 noites para chegada em 24/12', () => {
  assert.equal(regrasDeEstadia('capri', '2026-12-24', '2026-12-25').length, 1);
  assert.equal(regrasDeEstadia('capri', '2026-12-24', '2026-12-26').length, 0);
});

test('janeiro: mínimo de 3 noites', () => {
  assert.match(regrasDeEstadia('capri', '2027-01-10', '2027-01-12')[0], /3 noites/);
});

test('sem entrada nem saída de 31/12 a 02/01', () => {
  assert.ok(regrasDeEstadia('capri', '2026-12-27', '2027-01-01').some((a) => /31\/12/.test(a)));
});
