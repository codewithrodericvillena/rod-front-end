<?php

namespace App\Models\Concerns;

use App\Models\Branch;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Exists;
use Illuminate\Validation\Rules\Unique;
use LogicException;

/*
 * The one place that keeps branches apart. Every branch-owned model uses it.
 * Rename "branch" to what separates records in your system: shop, department, company.
 *
 * The branch always comes from the signed-in account. With no branch, queries find nothing,
 * unless seesAllBranches() says this person works across branches.
 * Raw DB::table() queries are not covered, so do not use them for these tables.
 */
trait BelongsToBranch
{
    protected static function bootBelongsToBranch(): void
    {
        static::addGlobalScope('branch', function (Builder $query) {
            if (! static::seesAllBranches()) {
                $query->where($query->getModel()->qualifyColumn('branch_id'), static::currentBranchId() ?? 0);
            }
        });

        // Signed in, the account's branch wins over anything a form says. Seeders and tests have no one signed in.
        static::creating(function (Model $model) {
            if (! static::seesAllBranches()) {
                $model->branch_id = static::currentBranchId() ?? $model->branch_id;
            }
        });

        static::updating(function (Model $model) {
            if ($model->isDirty('branch_id')) {
                throw new LogicException('A record never moves to another branch by editing it.');
            }
        });
    }

    public static function currentBranchId(): ?int
    {
        return auth()->user()?->branch_id;
    }

    public static function seesAllBranches(): bool
    {
        return auth()->user()?->can('see-all-branches') ?? false;
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    // For form checks. Laravel's own exists and unique rules do not use the scope above.
    public static function existsInBranch(string $column = 'id'): Exists
    {
        $rule = Rule::exists((new static)->getTable(), $column);

        return static::seesAllBranches() ? $rule : $rule->where('branch_id', static::currentBranchId() ?? 0);
    }

    public static function uniqueInBranch(string $column, ?int $branchId = null): Unique
    {
        return Rule::unique((new static)->getTable(), $column)->where('branch_id', $branchId ?? static::currentBranchId() ?? 0);
    }
}
