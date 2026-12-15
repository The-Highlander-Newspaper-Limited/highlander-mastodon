# frozen_string_literal: true

# Lets tools such as the Facebook-to-Mastodon dashboard read and replace an
# account's content categories, with the same rules as the admin UI
# (Admin::Accounts::CategoriesController).
class Api::V1::Admin::AccountCategoriesController < Api::BaseController
  include Authorization
  include AccountableConcern

  before_action -> { authorize_if_got_token! :'admin:read', :'admin:read:accounts' }, only: :show
  before_action -> { authorize_if_got_token! :'admin:write', :'admin:write:accounts' }, only: :update
  before_action :set_account

  after_action :verify_authorized

  def show
    authorize @account, :change_categories?
    render_categories
  end

  def update
    authorize @account, :change_categories?

    # Never clear categories by accident: an empty list must be sent on purpose (category_ids[]=)
    raise ActionController::ParameterMissing, :category_ids unless params.key?(:category_ids)

    category_ids = Array(params[:category_ids]).compact_blank.map(&:to_s).uniq
    return render json: { error: I18n.t('api.account_categories.errors.unknown_category') }, status: 422 if Category.where(id: category_ids).count != category_ids.size

    @account.user.current_account = current_account

    if @account.update(category_ids: category_ids)
      log_action :change_categories, @account
      render_categories
    else
      render json: { error: @account.errors.full_messages.to_sentence }, status: 422
    end
  end

  private

  def set_account
    @account = Account.find(params[:account_id])
    raise ActiveRecord::RecordNotFound unless @account.local? && @account.user.present?
  end

  def render_categories
    render json: @account.categories.ordered, each_serializer: REST::Custom::AccountCategories::CategorySerializer
  end
end
