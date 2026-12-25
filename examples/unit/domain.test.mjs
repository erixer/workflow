import test from 'node:test'
import assert from 'node:assert/strict'
import { moveBefore, overdue, canShowMove } from './domain.mjs'

const cards = Object.freeze(['a', 'b', 'c'])
test('move to start', () => assert.deepEqual(moveBefore(cards,'c','a'), ['c','a','b']))
test('move forward before anchor', () => assert.deepEqual(moveBefore(cards,'a','c'), ['b','a','c']))
test('append to end', () => assert.deepEqual(moveBefore(cards,'a'), ['b','c','a']))
test('self drop is a no-op', () => assert.deepEqual(moveBefore(cards,'b','b'), cards))
test('stale anchor', () => assert.throws(() => moveBefore(cards,'a','x'), /unknown anchor/))
test('missing card', () => assert.throws(() => moveBefore(cards,'x'), /unknown card/))
const today = '2026-12-20'
test('due today', () => assert.equal(overdue(today,today,false), false))
test('unfinished yesterday', () => assert.equal(overdue('2026-12-19',today,false), true))
test('done yesterday', () => assert.equal(overdue('2026-12-19',today,true), false))
test('no deadline', () => assert.equal(overdue(null,today,false), false))
test('member', () => assert.equal(canShowMove(true,'member'), true))
test('guest', () => assert.equal(canShowMove(true,'guest'), false))
test('revoked workspace', () => assert.equal(canShowMove(false,'manager'), false))
test('unknown role', () => assert.equal(canShowMove(true,'other'), false))
