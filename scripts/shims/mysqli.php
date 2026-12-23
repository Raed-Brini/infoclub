<?php
// mysqli_* functions backed by SQLite, so that answer keys can run without a MySQL server.
namespace T;
class Rows { public $all; public $i = 0; function __construct($a) { $this->all = $a; } }
function db() {
    global $DBFILE; static $p;
    if (!$p) {
        $p = new \PDO('sqlite:' . $DBFILE); $p->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
        $p->sqliteCreateFunction('CURDATE', fn() => '2026-12-22'); $p->sqliteCreateFunction('YEAR', fn($d) => (int)substr($d, 0, 4)); $p->sqliteCreateFunction('MONTH', fn($d) => (int)substr($d, 5, 2));
        $p->sqliteCreateFunction('DATEDIFF', fn($a, $b) => (int)round((strtotime($a) - strtotime($b)) / 86400));
    }
    return $p;
}
function setup($sql) { db()->exec($sql); }
function mysqli_connect($h, $u, $p, $b) { return new Rows([]); }
function mysqli_query($c, $q) { if (!($c instanceof Rows)) throw new \Exception('connection first'); $s = db()->query($q); if ($s->columnCount()) return new Rows($s->fetchAll(\PDO::FETCH_BOTH)); $c->i = $s->rowCount(); return true; }
function mysqli_num_rows($r) { return count($r->all); }
function mysqli_affected_rows($c) { return $c->i; }
function mysqli_fetch_array($r) { return $r->all[$r->i++] ?? null; }
function mysqli_close($c) {}
