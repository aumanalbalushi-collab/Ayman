//+------------------------------------------------------------------+
//| GoldBOS_Demo: port of assets/gold-bos.mjs (H1 break of structure) |
//| Stop 1xATR14, target 3R. Trades DEMO accounts only by default.    |
//+------------------------------------------------------------------+
#property version "1.00"
#include <Trade\Trade.mqh>

input double RiskPercent        = 1.0;   // Risk per trade, % of balance
input double DailyLossPercent   = 3.0;   // Stop for the day after this loss, %
input int    TesterUtcOffset    = 2;     // Server time minus UTC (hours), used in Strategy Tester
input bool   AllowRealAccount   = false; // Keep false
input long   Magic              = 20270101;

const double MIN_RISK_PRICE = 4.80; // 8 x 0.60 USD round-trip cost
const int    MAX_HOLD_BARS  = 72;

CTrade   trade;
datetime lastBar = 0;

int UtcOffsetSec()
{
   if(MQLInfoInteger(MQL_TESTER)) return TesterUtcOffset * 3600;
   return (int)MathRound((double)(TimeTradeServer() - TimeGMT()) / 3600.0) * 3600;
}

int OnInit()
{
   if(!AllowRealAccount && AccountInfoInteger(ACCOUNT_TRADE_MODE) != ACCOUNT_TRADE_MODE_DEMO)
   {
      Print("GoldBOS: demo accounts only. Not started.");
      return INIT_FAILED;
   }
   trade.SetExpertMagicNumber(Magic);
   trade.SetTypeFillingBySymbol(_Symbol);
   lastBar = iTime(_Symbol, PERIOD_H1, 0); // wait for the next H1 open, never chase a running bar
   Print("GoldBOS started on ", _Symbol, ", UTC offset hours: ", UtcOffsetSec() / 3600);
   return INIT_SUCCEEDED;
}

//--- EMA seeded with the first value; index i of the result matches v
void Ema(const double &v[], const int n, const int period, double &out[])
{
   ArrayResize(out, n);
   double k = 2.0 / (period + 1);
   for(int i = 0; i < n; i++) out[i] = (i == 0) ? v[0] : v[i] * k + out[i - 1] * (1 - k);
}

//--- +1 up, -1 down, 0 none: EMA20 vs EMA50 and close vs EMA50 on the last element
int Trend(const double &close[], const int n)
{
   if(n < 61) return 0;
   double e20[], e50[];
   Ema(close, n, 20, e20);
   Ema(close, n, 50, e50);
   if(e20[n - 1] > e50[n - 1] && close[n - 1] > e50[n - 1]) return 1;
   if(e20[n - 1] < e50[n - 1] && close[n - 1] < e50[n - 1]) return -1;
   return 0;
}

//--- returns +1 / -1 for a signal on the last closed H1 bar, else 0
int Signal(double &atrOut, double &closeOut)
{
   MqlRates r[];
   int n = CopyRates(_Symbol, PERIOD_H1, 1, 2000, r); // oldest first, closed bars only
   if(n < 300) { Print("GoldBOS: not enough H1 history: ", n); return 0; }
   int i = n - 1, off = UtcOffsetSec();

   // session: bar close hour in UTC must be 07..21
   MqlDateTime dt;
   TimeToStruct(r[i].time + 3600 - off, dt);
   if(dt.hour < 7 || dt.hour > 21) return 0;

   // Wilder ATR14 and its rank over the last 200 bars
   double atr[], pct[];
   ArrayResize(atr, n);
   ArrayResize(pct, n);
   atr[0] = 0; pct[0] = 0;
   for(int j = 1; j < n; j++)
   {
      double p = r[j - 1].close;
      double tr = MathMax(r[j].high - r[j].low, MathMax(MathAbs(r[j].high - p), MathAbs(r[j].low - p)));
      atr[j] = (j == 1) ? tr : (atr[j - 1] * 13 + tr) / 14;
      pct[j] = atr[j] / r[j].close;
   }
   int below = 0;
   for(int j = i - 199; j <= i; j++) if(pct[j] < pct[i]) below++;
   double rank = below / 200.0;
   if(rank < 0.25 || rank > 0.98) return 0;

   // 4h trend built from H1 on UTC boundaries, complete groups only
   double c4[];
   int m = 0;
   long group = -1;
   long closeUtc = (long)(r[i].time + 3600 - off);
   for(int j = 0; j < n; j++)
   {
      long g = (long)(r[j].time - off) / 14400;
      if((g + 1) * 14400 > closeUtc) break;
      if(g != group) { group = g; m++; ArrayResize(c4, m, 500); }
      c4[m - 1] = r[j].close;
   }
   int trend4 = Trend(c4, m);

   // daily trend from the broker's closed D1 bars
   MqlRates d[];
   int nd = CopyRates(_Symbol, PERIOD_D1, 1, 400, d);
   if(nd < 80) { Print("GoldBOS: not enough D1 history: ", nd); return 0; }
   double cd[];
   ArrayResize(cd, nd);
   for(int j = 0; j < nd; j++) cd[j] = d[j].close;
   int trendD = Trend(cd, nd);
   if(trend4 == 0 || trend4 != trendD) return 0;

   // last two confirmed swing highs and lows (3 bars each side)
   double sh = 0, psh = 0, sl = 0, psl = 0;
   int shi = -1, sli = -1, nh = 0, nl = 0;
   for(int p = i - 3; p >= 3 && (nh < 2 || nl < 2); p--)
   {
      bool isH = true, isL = true;
      for(int j = p - 3; j <= p + 3; j++)
      {
         if(j == p) continue;
         if(r[j].high >= r[p].high) isH = false;
         if(r[j].low <= r[p].low) isL = false;
      }
      if(isH && nh < 2) { if(nh == 0) { sh = r[p].high; shi = p; } else psh = r[p].high; nh++; }
      if(isL && nl < 2) { if(nl == 0) { sl = r[p].low; sli = p; } else psl = r[p].low; nl++; }
   }
   if(nh < 2 || nl < 2) return 0;

   int dir = trend4;
   if(dir * (r[i].close - r[i].open) <= 0) return 0;
   bool bos = (dir == 1)
      ? (r[i].close > sh && i - shi <= 60 && sh > psh && sl > psl)
      : (r[i].close < sl && i - sli <= 60 && sl < psl && sh < psh);
   if(!bos) return 0;

   atrOut = atr[i];
   closeOut = r[i].close;
   return dir;
}

bool HasPosition()
{
   for(int k = PositionsTotal() - 1; k >= 0; k--)
   {
      ulong t = PositionGetTicket(k);
      if(t == 0 || PositionGetString(POSITION_SYMBOL) != _Symbol || PositionGetInteger(POSITION_MAGIC) != Magic) continue;
      // time exit after 72 H1 bars
      if(iBarShift(_Symbol, PERIOD_H1, (datetime)PositionGetInteger(POSITION_TIME)) >= MAX_HOLD_BARS)
         trade.PositionClose(t);
      return true;
   }
   return false;
}

bool DailyLimitHit()
{
   datetime dayStart = iTime(_Symbol, PERIOD_D1, 0);
   if(!HistorySelect(dayStart, TimeCurrent() + 60)) return true;
   double pl = 0;
   for(int k = HistoryDealsTotal() - 1; k >= 0; k--)
   {
      ulong t = HistoryDealGetTicket(k);
      if(HistoryDealGetInteger(t, DEAL_MAGIC) != Magic) continue;
      pl += HistoryDealGetDouble(t, DEAL_PROFIT) + HistoryDealGetDouble(t, DEAL_SWAP) + HistoryDealGetDouble(t, DEAL_COMMISSION);
   }
   double startBalance = AccountInfoDouble(ACCOUNT_BALANCE) - pl;
   return pl <= -startBalance * DailyLossPercent / 100.0;
}

double Lots(const ENUM_ORDER_TYPE type, const double entry, const double stop)
{
   double lossPerLot = 0;
   if(!OrderCalcProfit(type, _Symbol, 1.0, entry, stop, lossPerLot) || lossPerLot >= 0) return 0;
   double step = SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_STEP);
   double lots = MathFloor(AccountInfoDouble(ACCOUNT_BALANCE) * RiskPercent / 100.0 / -lossPerLot / step) * step;
   if(lots < SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_MIN)) return 0; // never round risk up
   return MathMin(lots, SymbolInfoDouble(_Symbol, SYMBOL_VOLUME_MAX));
}

void OnTick()
{
   bool busy = HasPosition();
   datetime bar = iTime(_Symbol, PERIOD_H1, 0);
   if(bar == lastBar) return;
   lastBar = bar;
   if(busy) return;

   double atr = 0, signalClose = 0;
   int dir = Signal(atr, signalClose);
   if(dir == 0) return;
   if(DailyLimitHit()) { Print("GoldBOS: daily loss limit reached, no new trade."); return; }

   double entry = SymbolInfoDouble(_Symbol, dir == 1 ? SYMBOL_ASK : SYMBOL_BID);
   if(atr < MIN_RISK_PRICE) { Print("GoldBOS: stop too small vs cost, skipped."); return; }
   if(dir * (entry - signalClose) > 0.5 * atr) { Print("GoldBOS: price ran away, skipped."); return; }

   double stop = NormalizeDouble(entry - dir * atr, _Digits);
   double target = NormalizeDouble(entry + dir * 3 * atr, _Digits);
   ENUM_ORDER_TYPE type = (dir == 1) ? ORDER_TYPE_BUY : ORDER_TYPE_SELL;
   double lots = Lots(type, entry, stop);
   if(lots <= 0) { Print("GoldBOS: minimum lot risks more than the limit, skipped."); return; }

   bool sent = (dir == 1) ? trade.Buy(lots, _Symbol, 0, stop, target, "GoldBOS")
                          : trade.Sell(lots, _Symbol, 0, stop, target, "GoldBOS");
   if(!sent) Print("GoldBOS: order failed: ", trade.ResultRetcodeDescription());
}
//+------------------------------------------------------------------+
