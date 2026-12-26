// game.js - JavaScript + jQuery: game rules, computer AI, scoring, sounds, keyboard and click input
$(function () {
  var EMO = {rock: '\u270A', paper: '\u270B', scissors: '\u270C\uFE0F'};
  var BEATS = {rock: 'scissors', paper: 'rock', scissors: 'paper'};   // key beats value
  var COUNTER = {rock: 'paper', paper: 'scissors', scissors: 'rock'}; // move that beats key
  var MOVES = ['rock', 'paper', 'scissors'];
  var ps, cs, goal, busy, freq, lastMove, streak, bstreak, wins, rounds, AC = null, muted = false;

  function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } }
  function tone(f, d, t, v, to) {
    if (!AC || muted) return; var n = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = t || 'sine'; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d);
    g.gain.setValueAtTime(v || .12, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g); g.connect(AC.destination); o.start(); o.stop(n + d);
  }

  function newMatch() {
    ps = 0; cs = 0; goal = +$('#goal').val(); busy = false; freq = {rock: 1, paper: 1, scissors: 1}; lastMove = null;
    $('#ps').text(0); $('#cs').text(0); $('#target').text('First to ' + goal + ' wins');
    $('#ph, #ch').text(EMO.rock); $('#msg').attr('class', '').text('Choose your move!');
    $('#btns button').prop('disabled', false); $('#over').hide(); $('#hist').empty();
  }
  function resetAll() { streak = 0; bstreak = 0; wins = 0; rounds = 0; updateStats(); newMatch(); }

  function cpuPick() {
    if ($('#mode').val() === 'easy') return MOVES[Math.random() * 3 | 0];
    // Hard mode: predict the move you play most often (and your last move), then counter it
    var total = freq.rock + freq.paper + freq.scissors, best = 'rock';
    MOVES.forEach(function (m) { if (freq[m] > freq[best]) best = m; });
    var r = Math.random();
    if (r < .5) return COUNTER[best];
    if (r < .7 && lastMove) return COUNTER[lastMove];
    return MOVES[Math.random() * 3 | 0];
  }

  function play(move) {
    if (busy) return; busy = true; audio();
    $('#btns button').prop('disabled', true);
    $('#msg').attr('class', '').text('Rock... paper... scissors...');
    $('#ph, #ch').text(EMO.rock).removeClass('shake'); void $('#ph')[0].offsetWidth;
    $('#ph, #ch').addClass('shake');
    var c = cpuPick(); tone(220, .12, 'square', .08); setTimeout(function () { tone(220, .12, 'square', .08); }, 300); setTimeout(function () { tone(220, .12, 'square', .08); }, 600);
    setTimeout(function () {
      $('#ph, #ch').removeClass('shake'); $('#ph').text(EMO[move]); $('#ch').text(EMO[c]);
      freq[move]++; lastMove = move; rounds++;
      var res = move === c ? 'd' : (BEATS[move] === c ? 'w' : 'l');
      if (res === 'w') { ps++; wins++; streak++; bstreak = Math.max(bstreak, streak); $('#msg').attr('class', 'win').text('You win this round!'); tone(520, .25, 'triangle', .15, 1040); }
      else if (res === 'l') { cs++; streak = 0; $('#msg').attr('class', 'lose').text('Computer wins this round'); tone(300, .35, 'sawtooth', .1, 110); }
      else { $('#msg').attr('class', 'draw').text('It is a draw'); tone(400, .2, 'sine', .1); }
      $('#ps').text(ps); $('#cs').text(cs);
      $('#hist').append('<i class="' + res + '">' + EMO[move] + ' vs ' + EMO[c] + '</i>');
      updateStats();
      if (ps >= goal || cs >= goal) finish(ps >= goal); else { busy = false; $('#btns button').prop('disabled', false); }
    }, 950);
  }

  function finish(won) {
    $('#oh').text(won ? 'You won the match!' : 'The computer won the match');
    $('#ob').text('Final score: ' + ps + ' - ' + cs);
    $('#over').show();
    if (won) { tone(523, .15, 'triangle', .15); setTimeout(function () { tone(659, .15, 'triangle', .15); }, 150); setTimeout(function () { tone(784, .35, 'triangle', .15); }, 300); }
    else tone(200, .6, 'sawtooth', .12, 60);
  }
  function updateStats() { $('#streak').text(streak); $('#bstreak').text(bstreak); $('#rate').text(rounds ? Math.round(wins / rounds * 100) + '%' : '0%'); }

  $('#btns button').on('click', function () { play($(this).data('m')); });
  $(document).on('keydown', function (e) {
    var k = String.fromCharCode(e.which).toLowerCase(), map = {r: 'rock', p: 'paper', s: 'scissors', '1': 'rock', '2': 'paper', '3': 'scissors'};
    if (map[k]) play(map[k]);
  });
  $('#goal, #mode').on('change', function () { if (!busy) newMatch(); });
  $('#again').on('click', newMatch);
  $('#mute').on('click', function () { muted = !muted; $(this).html(muted ? '&#128263;' : '&#128266;'); });
  resetAll();
});
